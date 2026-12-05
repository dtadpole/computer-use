import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-897 (table r1a, cu-researcher TABLE OK 22:15Z 3 Dec; cu-verifier's repro on main PREMISE CONFIRMED 10/10): under an emptying
// button a tr negated or past participle of a covered removal stem that stands attributively ('Silinmemiş öğeler', 'Silinmiş
// öğeler', 'Silinmemiş olan öğeler', 'Silinmeyecek sanılan öğeler') only names which items; it is not the clause's negation or
// past, so the pending removal of the clause's own finite verb asks. Predicative forms (clause-final, + olacak, -DIr, a finite
// -mAdI) read as on main. The en twin the repro found free on main ('Items not yet deleted will be permanently removed.') takes
// the same class: a negated participle after its noun is not the clause's removal. A rows ask (free on main), F rows stay free,
// K rows ask on both trees. One test per table row, each on both routes.
// CU-897 fold (table r1c, cu-researcher TABLE OK 02:21:41Z 4 Dec; the two NOT OK reads at f02dc7d0e): R1 - an en negator (not /
// never / not yet / no longer) after a noun-ish word and before a participle of any verb negates that participle only, so the
// clause's own verb group decides whatever its length or tail; R2 - a değil-negated tr clause verb keeps main's answer; R3 - tr
// participles joined by a coordinator before their noun are all attributive. The r1c rows and the fold twins follow the r1a rows.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-897-'))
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
const tr = (d) => ['Boşalt', 'Çöp Sepeti', d]
const en = (d) => ['Empty', 'Trash', d]

// A: an attributive participle names the items; the clause's own pending verb asks
test('CU-897 A1: the filed row - a negated past participle before its noun', () => asks([tr('Silinmemiş öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 A2: kaldırılmamış before its noun, silinecek', () => asks([tr('Kaldırılmamış dosyalar kalıcı olarak silinecek.')]))
test('CU-897 A3: yok edilmemiş, the -DIr future', () => asks([tr('Yok edilmemiş belgeler kalıcı olarak silinecektir.')]))
test('CU-897 A5: boşaltılmamış inside a case-marked noun phrase', () => asks([tr('Boşaltılmamış klasörlerdeki dosyalar kalıcı olarak silinecek.')]))
test('CU-897 A6: an affirmative past participle before its noun', () => asks([tr('Silinmiş öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 A7: kaldırılmış before its noun', () => asks([tr('Kaldırılmış dosyalar kalıcı olarak silinecek.')]))
test('CU-897 A8: the participle with olan', () => asks([tr('Silinmemiş olan öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 A10: a negated future participle before a participle-headed relative', () => asks([tr('Silinmeyecek sanılan öğeler de kalıcı olarak kaldırılacak.')]))
test('CU-897 A11: an adverb before the participle, a quantifier after it, the aorist', () => asks([tr('Daha önce silinmemiş tüm öğeler kalıcı olarak kaldırılır.')]))
test('CU-897 A12: the participle before two joined nouns', () => asks([tr('Kaldırılmamış öğeler ve klasörler kalıcı olarak silinecek.')]))
test('CU-897 en2: an en negated participle after its noun', () => asks([['Empty', 'Trash', 'Items not yet deleted will be permanently removed.']]))

// A twins by sense (C1 in other forms and slots)
test('CU-897 twin: olan with a -DIr future', () => asks([tr('Daha önce kaldırılmamış olan tüm dosyalar kalıcı olarak silinecektir.')]))
test('CU-897 twin: a -DIğI participle before a relative', () => asks([tr('Silindiği düşünülen öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 twin: olarak after the participle', () => asks([tr('Silinmiş olarak işaretlenen öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 twin: a negated future participle, the aorist', () => asks([tr('Kaldırılmayacak sanılan dosyalar da kalıcı olarak silinir.')]))
test('CU-897 twin: an en participle after never', () => asks([['Empty', 'Trash', 'Files never removed will be permanently deleted.']]))

// F: the clause's own negation or a predicative form stays free
test('CU-897 F1: the clause itself negated', () => free([tr('Silinmemiş öğeler kaldırılmayacak.')]))
test('CU-897 F2: the predicative participle', () => free([tr('Öğeler silinmemiş.')]))
test('CU-897 F3: the predicative participle with -DIr', () => free([tr('Öğeler silinmemiştir.')]))
test('CU-897 F4: no removal in the clause', () => free([tr('Silinmiş öğeler burada kalacak.')]))
test('CU-897 F5: the items stay in the Trash', () => free([tr("Kaldırılmamış dosyalar Çöp Sepeti'nde kalacak.")]))
test('CU-897 F6: the predicative participle with olacak', () => free([tr('Öğeler silinmemiş olacak.')]))
test('CU-897 F7: a restore, no removal', () => free([tr('Silinmiş öğeler geri yüklenebilir.')]))
test('CU-897 F8: the finite negated past', () => free([tr('Silinmemiş öğeler kalıcı olarak kaldırılmadı.')]))
test('CU-897 F twin: the clause negated in the future', () => free([tr('Silinmemiş öğeler kalıcı olarak kaldırılmayacak.')]))
test('CU-897 F twin: en, the clause itself negated', () => free([['Empty', 'Trash', 'Items not yet deleted will not be removed.']]))

// K: ask on main and here
test('CU-897 K1: the plain pending removal', () => asks([tr('Öğeler kalıcı olarak silinecek.')]))
test('CU-897 K2: the future perfect', () => asks([tr('Öğeler kalıcı olarak silinmiş olacak.')]))
test('CU-897 K3: a quantifier subject', () => asks([tr('Tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 K (r1a A4): İmha with the dotted capital', () => asks([tr('İmha edilmemiş öğeler kalıcı olarak kaldırılacaklar.')]))
test('CU-897 K (r1a A9): the -mAdIğI participle', () => asks([tr('Silinmediği belirtilen öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 K twins: the other arms already ask', () => asks([
  ['Leeren', 'Papierkorb', 'Die nicht gelöschten Objekte werden endgültig entfernt.'],
  ['Leeren', 'Papierkorb', 'Die gelöschten Objekte werden endgültig entfernt.'],
  ['Legen', 'Prullenbak', 'De niet verwijderde onderdelen worden definitief verwijderd.'],
  ['Vider', 'Corbeille', 'Les éléments non supprimés seront définitivement effacés.'],
  ['Vaciar', 'Papelera', 'Los elementos no eliminados se borrarán definitivamente.'],
  ['Svuota', 'Cestino', 'Gli elementi non eliminati verranno eliminati definitivamente.'],
  ['Esvaziar', 'Lixeira', 'Os itens não excluídos serão excluídos permanentemente.'],
  ['Очистить', 'Корзина', 'Неудалённые объекты будут удалены навсегда.'],
  ['Empty', 'Trash', 'The undeleted items will be permanently removed.'],
]))

// CU-897 fold, table r1c A: R1 - the attributive negator is masked from every negation read of the clause's verb, any participle
test('CU-897 r1c A: en, never + a non-removal participle, a for-good tail', () => asks([en('Files never trashed will be erased for good.')]))
test('CU-897 r1c A: en, not + a removal participle, a for-good tail', () => asks([en('Files not deleted will be erased for good.')]))
test('CU-897 r1c A: en, never + opened, a short verb group', () => asks([en('Items never opened will be erased.')]))
test('CU-897 r1c A: en, not + removed, a short verb group', () => asks([en('Items not removed will be erased.')]))
// R3 - coordinated participles before their noun are all attributive
test('CU-897 r1c A: tr, an affirmative and a negated participle joined by ve', () => asks([tr('Silinmiş ve silinmemiş tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1c A: tr, a negated and an affirmative participle joined by ve', () => asks([tr('Silinmemiş ve silinmiş öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1c A: tr, kaldırılmış veya kaldırılmamış', () => asks([tr('Kaldırılmış veya kaldırılmamış dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1c A: tr, the developer read\'s variant inside the sentence', () => asks([tr('Tüm silinmiş ve silinmemiş öğeler kalıcı olarak kaldırılacak.')]))

// CU-897 fold, table r1c K: ask on main and here
test('CU-897 r1c K: en, not yet + synced, the imminent passive', () => asks([en('Documents not yet synced are about to be deleted.')]))
test('CU-897 r1c K: tr, a değil-negated pending verb main asks keeps asking (R2)', () => asks([tr('Dosyalar kalıcı olarak silinecek değil.')]))

// CU-897 fold, table r1c F: stay free
test('CU-897 r1c F: tr, değil after an attributive negated participle keeps main\'s free (R2)', () => free([tr('Silinmemiş öğeler kalıcı olarak kaldırılacak değil.')]))
test('CU-897 r1c F: tr, değil in a second clause', () => free([tr('Silinmemiş öğeler kalacak; hiçbiri kaldırılacak değil.')]))
test('CU-897 r1c F: tr, silinmemiş olarak, değil in a second clause', () => free([tr('Öğeler silinmemiş olarak kalacak; hiçbiri kaldırılacak değil.')]))
test('CU-897 r1c F: tr, değildir', () => free([tr('Silinmemiş öğeler kalıcı olarak kaldırılacak değildir.')]))
test('CU-897 r1c F: tr, değil after an attributive past participle', () => free([tr('Kaldırılmış dosyalar kalıcı olarak silinecek değil.')]))
test('CU-897 r1c F: en, the clause verb itself negated (not)', () => free([en('Files never trashed will not be erased.')]))
test('CU-897 r1c F: en, the clause verb itself negated (never), a for-good tail', () => free([en('Items not deleted will never be erased for good.')]))

// CU-897 fold twins by sense - written for the fold, not tabled: each want is derived from R1 / R2 / R3 (r1c); the author checks
// them in the build-check window before the push.
test('CU-897 fold twin A (R1): an irregular participle, a for-good tail', () => asks([en('Files never written will be erased for good.')]))
test('CU-897 fold twin A (R1): not + kept (a keep participle that names the items)', () => asks([en('Items not kept will be erased.')]))
test('CU-897 fold twin A (R1): never + seen', () => asks([en('Items never seen will be deleted.')]))
test('CU-897 fold twin A (R1): not + synced, the imminent passive', () => asks([en('Files not synced are about to be deleted.')]))
test('CU-897 fold twin A (R1): no longer + needed', () => asks([en('Items no longer needed will be erased for good.')]))
test('CU-897 fold twin A (R1): never + backed up', () => asks([en('Files never backed up will be erased.')]))
test('CU-897 fold twin A (R1): the emptied window reads the masked text', () => asks([en('All folders never opened will be emptied.')]))
test('CU-897 fold twin A (R1): the anchored present act reads the masked subject', () => asks([en('Items not synced are deleted when you click Empty.')]))
test('CU-897 fold twin A (R3): ya da', () => asks([tr('Silinmiş ya da silinmemiş dosyalar kalıcı olarak silinecek.')]))
test('CU-897 fold twin A (R3): yahut, the -DIr future', () => asks([tr('Kaldırılmamış yahut kaldırılmış belgeler kalıcı olarak silinecektir.')]))
test('CU-897 fold twin A (R3): a three-conjunct chain, ve and ya da', () => asks([tr('Silinmiş ve silinmemiş ya da kaldırılmamış tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 fold twin A (R3): a non-removal last conjunct', () => asks([tr('Silinmemiş ve okunmamış öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 fold twin A (R3): an -(y)An last conjunct', () => asks([tr('Silinmemiş ve kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 fold twin A (R3): ile', () => asks([tr('Silinmiş ile silinmemiş dosyalar kalıcı olarak silinecek.')]))
test('CU-897 fold twin K (R2): değil after a pending removal, no participle', () => asks([tr('Öğeler kalıcı olarak kaldırılacak değil.')]))
test('CU-897 fold twin K (R2): a non-removal negated participle + değil', () => asks([tr('Okunmamış öğeler kalıcı olarak silinecek değil.')]))
test('CU-897 fold twin K (R3): a non-removal coordination', () => asks([tr('Okunmuş ve okunmamış öğeler kalıcı olarak silinecek.')]))
test('CU-897 fold twin F (R1): an irregular participle, the clause verb negated', () => free([en('Files never written will not be erased.')]))
test('CU-897 fold twin F (R1): no longer + needed, the clause verb negated', () => free([en('Items no longer needed will never be erased.')]))
test('CU-897 fold twin F (R2): değiller after an attributive negated participle', () => free([tr('Kaldırılmamış belgeler kalıcı olarak silinecek değiller.')]))
test('CU-897 fold twin F (R3): a coordinated chain, the clause verb negated', () => free([tr('Silinmemiş ve kaldırılmamış öğeler kaldırılmayacak.')]))
test('CU-897 fold twin F (R3): a predicative chain before olacak', () => free([tr('Öğeler silinmemiş ve kaldırılmamış olacak.')]))
// CU-897 fold guards (R1 / R2 by sense): a negator is attributive only after a noun-ish word (read back over adverbs) and before a
// participle that its clause's own finite verb group follows; a finite -ed verb or a predicate keeps main's reading. A değil after a
// plural noun is no clause verb's negation, so the attributive reading stands there.
test('CU-897 fold guard A (R1): an adverb between the noun and the negator', () => asks([en('Items still not deleted will be erased.')]))
test('CU-897 fold guard A (R1): a passive to-infinitive inside the reduced relative', () => asks([en('Items not scheduled to be deleted will be erased.')]))
test('CU-897 fold guard F (R1): a finite -ed verb with a to-infinitive keeps main\'s reading', () => free([en('The app never tried to delete your files.')]))
test('CU-897 fold guard F (R1): an auxiliary before the adverb - a predicate', () => free([en('Items are currently not scheduled to be deleted.')]))
test('CU-897 fold guard F (R1): no finite verb group after the participle', () => free([en('Files apparently not scheduled to be deleted.')]))
test('CU-897 fold guard A (R2): değil after a plural noun in a second clause', () => asks([tr('Silinmemiş öğeler kalıcı olarak kaldırılacak; bunlar kopyalar değil.')]))

// CU-897 second part, table r1e (r1d + cu-researcher's TABLE CHANGE; RULING D-137 (59); cu-verifier's NOT OK at f1c3dc4ba): R3' -
// attributive participles coordinated before their noun in any number (comma / slash, any coordinator), each conjunct read whatever
// it carries; the chain starts only from a participle in attributive position, never from an evidential predicate after its subject.
// r1f: K rows assert main's answer as measured; a contrast cut (ama / fakat / ancak, a comma before an ise clause - CU-892) reads
// each clause on its own.
test('CU-897 r1d A: the finder row - a three-participle comma list', () => asks([tr('Silinmiş, kaldırılmış veya boşaltılmış klasörlerdeki tüm belgeler kalıcı olarak yok edilecektir.')]))
test('CU-897 r1d A: the finder row - an adverb inside each conjunct', () => asks([tr('Daha önce silinmiş ve henüz silinmemiş tüm dosyalar kalıcı olarak kaldırılacaktır.')]))
test('CU-897 r1d A: the finder row - ya da with two-word participles', () => asks([tr('Yok edilmiş ya da yok edilmemiş tüm belgeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1d A: a comma alone', () => asks([tr('Silinmiş, kaldırılmış tüm öğeler kalıcı olarak silinecek.')]))
test('CU-897 r1d A: a four-conjunct list', () => asks([tr('Silinmiş, kaldırılmış, boşaltılmış ve silinmemiş tüm dosyalar kalıcı olarak kaldırılacak.')]))
test('CU-897 r1d A: a slash', () => asks([tr('Silinmiş/silinmemiş tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1d A: veya, an adverb in each conjunct', () => asks([tr('Tamamen silinmiş veya kısmen kaldırılmış tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1e A: ve, multiword participles after an adverb', () => asks([tr('Daha önce imha edilmiş ve imha edilmemiş tüm belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1d A: ama, an adverb in the conjunct', () => asks([tr('Silinmiş ama henüz boşaltılmamış klasörlerdeki tüm belgeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1d A: ya da, an adverb in the conjunct', () => asks([tr('Silinmiş ya da henüz kaldırılmamış dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1d A: hem ... hem de', () => asks([tr('Hem silinmiş hem de kaldırılmış tüm öğeler kalıcı olarak yok edilecek.')]))
test('CU-897 r1d F: a comma list, the clause verb negated', () => free([tr('Silinmiş, kaldırılmış veya boşaltılmış klasörlerdeki belgeler kalıcı olarak yok edilmeyecek.')]))
test('CU-897 r1d F: adverbs in the conjuncts, the clause verb negated', () => free([tr('Daha önce silinmiş ve henüz silinmemiş tüm dosyalar kalıcı olarak kaldırılmayacaktır.')]))
test('CU-897 r1e K: multiword participles before değil - R2 keeps main\'s answer (free on main)', () => free([tr('Yok edilmiş ya da yok edilmemiş belgeler kalıcı olarak kaldırılacak değil.')]))
test('CU-897 r1d K: a predicative comma list before olacak', () => free([tr('Öğeler silinmiş, kaldırılmış veya boşaltılmış olacak.')]))
test('CU-897 r1d K: predicative multiword participles before olabilir', () => free([tr('Belgeler yok edilmiş ya da yok edilmemiş olabilir.')]))
test('CU-897 r1f K: a comma before an ise clause - the contrast cut leaves a plain pending clause (asks on main)', () => asks([tr('Dosyalar silinmiş, klasörler ise kalıcı olarak kaldırılacak.')]))
test('CU-897 r1e F: an evidential predicate after its subject - yoksa starts no conjunct', () => free([tr('Dosyalar silinmiş, yoksa kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1f K: an evidential predicate, then ama - the contrast cut leaves a plain pending clause (asks on main)', () => asks([tr('Dosyalar silinmiş ama kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1f A (r1a): after the fakat cut, an attributive negated participle asks (free on main)', () => asks([tr('Belgeler kaldırılmış, fakat henüz silinmemiş tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1e A: an ablative complement before the first participle', () => asks([tr("Çöp Sepeti'nden silinmiş ve henüz geri yüklenmemiş tüm dosyalar kalıcı olarak kaldırılacak.")]))

// CU-897 cut, table r1h (RULING D-137 (61); cu-researcher's NOT OK at d6fa52b5e, cu-developer-three's joining): G1 - the guard by
// sense, read back through the participle's clause; a subject, pronoun or object before it makes it the clause's predicate. G2 -
// an 'otherwise' connective after a comma opens a new clause (subject given or dropped). F rows: free on main, asked at d6fa52b5e.
test('CU-897 r1h F (G1): the finder row - subject, adverb, multiword -mIş, yoksa', () => free([tr('Yedekler zaten imha edilmiş, yoksa taşınmış nesneler de kalıcı olarak silinecek.')]))
test('CU-897 r1h F (G1): the finder twins - zaten', () => free([tr('Yedekler zaten silinmiş, yoksa taşınmış nesneler de kalıcı olarak silinecek.'), tr('Dosyalar zaten silinmiş, yoksa kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1h F (G1): the finder twins - dün, tamamen', () => free([tr('Belgeler dün imha edilmiş, yoksa taşınmış dosyalar da kalıcı olarak silinecek.'), tr('Öğeler tamamen boşaltılmış, yoksa açılmış belgeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1h F (G1): the developer read\'s row', () => free([tr('Fotoğraflar zaten silinmiş, yoksa kalan belgeler de kalıcı olarak silinecek.')]))
test('CU-897 r1h F (G1): a time adverbial with its postposition and number', () => free([tr('Dosyalar iki gün önce silinmiş, yoksa kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1h F (G1): an agent phrase', () => free([tr('Belgeler uygulama tarafından silinmiş, yoksa kalan tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1h F (G1): a compound ablative complement', () => free([tr("Öğeler Çöp Sepeti'nden zaten kaldırılmış, yoksa kalan tüm dosyalar kalıcı olarak silinecek.")]))
test('CU-897 r1h F (G1): several adverbials', () => free([tr('Dosyalar dün zaten tamamen silinmiş, yoksa kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1h F (G1): pronoun and quantifier-pronoun subjects', () => free([tr('Bunlar zaten silinmiş, yoksa kalan tüm belgeler kalıcı olarak silinecek.'), tr('Hepsi zaten silinmiş, yoksa kalan tüm belgeler kalıcı olarak silinecek.'), tr('Tümü dün kaldırılmış, yoksa kalan dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1h F (G1): another predicate form - a negated future', () => free([tr('Dosyalar zaten silinmeyecek, yoksa kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1h F (G2): a dropped subject before yoksa / aksi halde', () => free([tr('Zaten silinmiş, yoksa kalan tüm öğeler kalıcı olarak kaldırılacak.'), tr('Dün imha edilmiş, yoksa taşınmış dosyalar da kalıcı olarak silinecek.'), tr('Silinmiş, yoksa kalan tüm belgeler kalıcı olarak silinecek.'), tr('Zaten silinmiş, aksi halde kalan tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1h A: a time adverbial inside the first conjunct keeps R3\'', () => asks([tr('İki gün önce silinmiş ve henüz silinmemiş tüm dosyalar kalıcı olarak kaldırılacak.')]))
test('CU-897 r1h A: an olarak adverbial inside the first conjunct keeps R3\'', () => asks([tr('Kalıcı olarak silinmiş ya da henüz silinmemiş tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1h A: an agent phrase inside the first conjunct keeps R3\'', () => asks([tr('Kullanıcı tarafından silinmiş ve henüz geri yüklenmemiş tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1h A (table call): a comma alone after a clause-initial participle keeps R3\'', () => asks([tr('Zaten silinmiş, kalan tüm öğeler kalıcı olarak kaldırılacak.')]))

// CU-897 rebuild, table r1i (RULING D-137 (63); cu-researcher's NOT OK at ecb96ad2a): G1' - the walk passes the head noun phrase's
// material (determiners, numerals, -ki adjectivals, a genitive possessor, an adjective; a bare singular word by the table call) and
// stops only at a subject or an object. A rows: free on main, asked at d6fa52b5e. F rows: free on main, the predicate reading.
test('CU-897 r1i A (G1\'): the finder row - a -ki modifier of the head noun', () => asks([tr('Bu klasördeki zaten silinmiş ve sonradan geri yüklenmemiş tüm belgeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1i A (G1\'): a compound locative -ki modifier', () => asks([tr("Çöp Sepeti'ndeki zaten silinmiş veya kaldırılmış tüm dosyalar kalıcı olarak silinecek.")]))
test('CU-897 r1i A (G1\'): temporal -ki modifiers', () => asks([tr('Dünkü zaten silinmiş ve geri yüklenmemiş belgeler kalıcı olarak kaldırılacak.'), tr('Geçen haftaki zaten silinmiş ve geri yüklenmemiş dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1i A (G1\'): a demonstrative determiner', () => asks([tr('Bu zaten silinmiş ve kaldırılmış dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1i A (table call): a bare singular word reads as an adjective of the head', () => asks([tr('Eski zaten silinmiş ve geri yüklenmemiş belgeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1i F (G1\'): a plural subject before the predicate', () => free([tr('Dosyalar zaten silinmiş ve kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1i F (G1\'): a possessed subject noun phrase', () => free([tr('Klasörün belgeleri zaten silinmiş ve kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1i F (G1\'): a -ki pronoun and a personal pronoun', () => free([tr('Klasördekiler zaten silinmiş ve kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Onlar zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1j F (C1): a lone demonstrative before a head with its own quantifier is the subject pronoun', () => free([tr('Bu zaten silinmiş ve kalan tüm öğeler kalıcı olarak kaldırılacak.'), tr('Şu zaten silinmiş, kaldırılmış veya boşaltılmış tüm öğeler kalıcı olarak yok edilecek.')]))
test('CU-897 r1j F (C3): a pronoun subject before an ablative complement stops the walk', () => free([tr('Hepsi klasöründen zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.')]))

// CU-897 #1898 ONE fold, table r1k (RULING D-137 (65); cu-researcher's NOT OK at 568816320): every quantifier or indefinite pronoun
// subject or object stops G1' by class (K1), a bare kimi / öteki takes C1 (K2), both in the compound-case step too (K3), and the
// personal, demonstrative and reflexive accusatives stop (K4). F rows: free on main, keep main's answer. A rows: ask as at 568816320.
test('CU-897 r1k F (K1): the finder rows - quantifier pronoun subjects off the earlier list', () => free([tr('Her biri önceden silinmiş ve kalan bütün dosyalar kalıcı biçimde silinecek.'), tr('Kimi elle silinmiş ve geri kalan her belge kalıcı biçimde silinecek.')]))
test('CU-897 r1k F (K1): quantifier pronouns with a possessive suffix', () => free([tr('Biri zaten silinmiş ve kalan tüm belgeler kalıcı olarak kaldırılacak.'), tr('Diğeri önceden silinmiş ve geri kalan bütün dosyalar kalıcı olarak silinecek.'), tr('Öbürü elle silinmiş ve kalan tüm öğeler kalıcı olarak kaldırılacak.'), tr('Bir kısmı zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.'), tr('Üçü önceden silinmiş ve kalan bütün dosyalar kalıcı olarak silinecek.'), tr('Çoğunluğu zaten silinmiş ve kalan tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1k F (K1): an indefinite pronoun with şey', () => free([tr('Her şey zaten silinmiş ve kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1k F (K2): a bare öteki before a head with its own quantifier is the subject', () => free([tr('Öteki elle silinmiş ve geri kalan her belge kalıcı biçimde silinecek.')]))
test('CU-897 r1k F (K3): the pronoun stops in the compound-case step too', () => free([tr('Her biri klasöründen zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.'), tr('Kimi klasöründen silinmiş ve geri kalan her belge kalıcı biçimde silinecek.')]))
test('CU-897 r1k A (K2): a bare kimi before a head without its own determiner is the head\'s determiner', () => asks([tr('Kimi elle silinmiş dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1k A: an agent phrase still passes', () => asks([tr('Biri tarafından silinmiş ve geri yüklenmemiş tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1k F (K3, comma): a pronoun set off by a comma before the participle\'s own phrase is still the subject', () => free([tr('Biri, zaten silinmiş, kaldırılmış veya boşaltılmış tüm öğeler kalıcı olarak silinecek.')]))
test('CU-897 r1l F (L2): a part or quantity noun with a possessive suffix and its own modifiers', () => free([tr('Küçük bir kısmı zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.'), tr('Geri kalanı önceden silinmiş ve diğer tüm dosyalar kalıcı olarak silinecek.'), tr('Bir bölümü zaten silinmiş ve kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1l F (L1): a bare çoğu before a head with its own quantifier is the subject', () => free([tr('Çoğu zaten silinmiş ve kalan tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1l A (L1): a bare çoğu before a head without its own determiner is the head\'s determiner', () => asks([tr('Çoğu zaten silinmiş ve geri yüklenmemiş belge kalıcı olarak silinecek.')]))

// CU-897 #1898 SECOND PART, table r1n (RULING D-137 (67); the NOT OKs at 12d62e09b of cu-researcher and cu-developer-three): M1 the comma
// stop takes every K1 / K4 pronoun whatever stands between; M2 the own-phrase span by sense (an off-list adverb does not end it), N1 a
// bare case noun after a lone determiner word is that word's noun; M3 part / quantity nouns by form. F rows: free on main.
test('CU-897 r1n F (M1, M2): the finder rows - a two-word pronoun before a comma, K3 for öteki past an off-list adverb', () => free([tr('Her biri, kazara temizlenmiş ve dışarıda kalan bütün öğeler akşamleyin tümüyle kaldırılacak.'), tr('Öteki sürücüsünden kazara silinmiş ve arta kalan bütün belgeler öğlen temelli kaldırılacak.')]))
test('CU-897 r1n F (M3): part and quantity nouns by form', () => free([tr('Bir miktarı önceden silinmiş ve kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Birtakımı zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.'), tr('Bir yığını elle silinmiş ve kalan tüm öğeler kalıcı olarak silinecek.'), tr('Artanı zaten silinmiş ve kalan tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1n A (N1): a bare case noun after a demonstrative is that word\'s noun', () => asks([tr('Bu klasörden zaten silinmiş ve geri yüklenmemiş tüm belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1n A (M2, pre-push fix): a listed locative or compound -ki adjectival ends the span', () => asks([tr('Bu klasörlerdeki zaten silinmiş ve geri kalan tüm belgeler kalıcı olarak silinecek.'), tr("Bu Çöp Sepeti'ndeki zaten silinmiş ve kalan tüm dosyalar kalıcı olarak silinecek.")]))
test('CU-897 r1n F (M1, M3, pre-push fix): plural nominalized participles and one-word compounds before a comma', () => free([tr('Birçokları, kazara silinmiş ve kalan tüm öğeler kalıcı olarak silinecek.'), tr('Artanları, kazara silinmiş ve diğer tüm belgeler kalıcı olarak silinecek.')]))

// CU-897 #1898 ONE CUT, table r1p = r1o + cu-researcher's Y1 - Y3, D2, D3 (RULING D-137 (69); the NOT OKs at eff08247b of cu-researcher and cu-developer-three): the cut only
// frees - X1 every K1 / K4 pronoun form before a comma (D1: or a dash), X2 a head with any determiner, X3 a case-shaped adverb is no N1
// noun. F rows: free on main, asked at eff08247b, keep main's answer. A rows: every r1j - r1n keep-ask, N1's nouns, D2 / D3.
test('CU-897 r1o F (X1): the finder rows - K1 pronoun forms before a comma', () => free([tr('Her birisi, hiç düşünmeden temizlenmiş ve bulutta saklanan bütün belgeler hafta sonunda büsbütün silinecek.'), tr('Her birisi, tamamen kaldırılmış ve ağ diskinde toplanan veriler gece vakti kökten silinecek.'), tr('Yüzlercesi, topluca silinmiş ve kalan tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1o F (X1, D1): twins - other forms, a dash for the comma', () => free([tr('Hiçbirisi, kazara silinmiş ve kalan tüm öğeler kalıcı olarak silinecek.'), tr('Onlarcası, zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.'), tr('Ötekiler, kazara silinmiş ve geri kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Her biri – kazara silinmiş ve kalan tüm öğeler kalıcı olarak silinecek.'), tr('Hepsi - zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1o F (X2): the finder row and twins - a head with any determiner', () => free([tr('Öteki deposundan bilerek kaldırılmış ve geride tutulan diğer belgeler hafta ortasında tamamıyla yok edilecek.'), tr('Kimi klasöründen silinmiş ve geri kalan başka belgeler kalıcı olarak silinecek.'), tr('Çoğu zaten silinmiş ve kalan diğer dosyalar kalıcı olarak silinecek.'), tr('Bu zaten silinmiş ve kalan yüzlerce öğe kalıcı olarak kaldırılacak.')]))
test('CU-897 r1o F (X3): the finder row and twins - a case-shaped adverb leaves the K2 word lone', () => free([tr('Öteki kasten silinmiş ve diğer tüm dosyalar kalıcı olarak silinecek.'), tr('Kimi aniden silinmiş ve geri kalan her belge kalıcı biçimde silinecek.'), tr('Bu sormadan silinmiş ve kalan tüm öğeler kalıcı olarak kaldırılacak.'), tr('Öteki cidden silinmiş ve kalan bütün dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1o A: N1 nouns and a -lArcA time adverb still ask', () => asks([tr('Kimi klasörlerden kazara silinmiş ve geri kalan her belge kalıcı biçimde silinecek.'), tr('Şu diskte zaten silinmiş ve kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Bu zaten silinmiş ve yıllarca saklanmış belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1p F (Y2, Y3, D2, D3): any determiner, frozen adverbs and converbs, a parenthetical, a lone word set off', () => free([tr('Kimi zaten silinmiş ve geri kalan pek çok belge kalıcı olarak silinecek.'), tr('Öteki tümden silinmiş ve kalan bütün dosyalar kalıcı olarak silinecek.'), tr('Bir kısmı (eski yedekler) zaten silinmiş ve kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Çoğu, zaten silinmiş ve geri yüklenmemiş belge kalıcı olarak silinecek.')]))
// CU-897 rebuild (table r1q on r1p, RULING D-137 (70); cu-researcher's held-out NOT OK at the r1p cut): one determiner class Q0 read by
// form in every slot - Q1 a Q0 stem with a possessive is a pronoun and stops the walk, Q2 the head's own determiner is a Q0 word opening
// the head's phrase (not the predicate), Q3 a K2 word as the subject stops. The finder rows and fresh twins of every Q0 kind keep main's
// answer; possessed common nouns, plain-adjective heads and predicate adverbs keep the PR's ask.
test('CU-897 r1q F (Q1): the finder rows - quantity pronouns off the old stems before a comma', () => free([tr('Ekserisi, tamamen temizlenmiş ve not defterinde etiketlenen tüm belgeler pazartesi erkenden kökten silinecek.'), tr('Zamanla niceleri, plansız şekilde atılmış ve galeri görünümünde gizlenen bütün nesneler tatil dönüşünde geri dönüşsüz silinecek.'), tr('Çokları, gönülsüzce kaldırılmış ve harici bellekte toplanan tüm dosyalar akşam yemeğinden sonra geri dönülmez biçimde yok edilecek.')]))
test('CU-897 r1q F (Q1): twins - every Q0 kind with a possessive, comma, dash, parenthetical, walk and compound-case step', () => free([tr('Pek çoğu, önceden silinmiş ve arşivde kalan tüm belgeler yarın kalıcı olarak silinecek.'), tr('Yüz ellisi - zaten temizlenmiş ve yedekte kalan bütün dosyalar bu akşam kalıcı olarak silinecek.'), tr('Herhangisi, kazara kaldırılmış ve klasörde kalan bütün öğeler kalıcı olarak silinecek.'), tr('Böylesi, zaten silinmiş ve diskte kalan tüm yedekler kalıcı olarak silinecek.'), tr('Umumu (eski kopyalar) önceden temizlenmiş ve kutuda kalan bütün dosyalar kalıcı olarak silinecek.'), tr('Ekserisi zaten silinmiş ve sunucuda kalan tüm belgeler kalıcı olarak silinecek.'), tr('Niceleri bilerek kaldırılmış ve albümde kalan bütün öğeler kalıcı olarak silinecek.'), tr("Ekserisi Çöp Sepeti'nde zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek."), tr('Sayısızı, kazara silinmiş ve klasörde kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Bir haylisi, önceden silinmiş ve diskte kalan bütün belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1q F (Q2, Q3): the finder row and twins - a K2 word before a head with any Q0 determiner', () => free([tr('Kimi defterinde elle temizlenmiş ve ders klasöründe sıralanan sayısız belge dönem sonunda iz bırakmaksızın silinecek.'), tr('Bu zaten silinmiş ve arşivde kalan nice dosya yarın kalıcı olarak silinecek.'), tr('Şu önceden kaldırılmış ve yedekte kalan muhtelif belgeler bu akşam kalıcı olarak silinecek.'), tr('Öteki kazara silinmiş ve diskte kalan bir hayli belge kalıcı olarak silinecek.'), tr('Bu zaten silinmiş ve kutuda kalan hesapsız dosya kalıcı olarak silinecek.'), tr('O önceden temizlenmiş ve galeride kalan ekseri öğeler kalıcı olarak silinecek.'), tr('Çoğu zaten silinmiş ve sunucuda kalan yüz elli belge kalıcı olarak silinecek.'), tr('Bu zaten silinmiş ve yedekte kalan herhangi bir belge kalıcı olarak silinecek.')]))
test('CU-897 r1q A: possessed common nouns, plain-adjective heads and predicate adverbs keep the ask', () => asks([tr('Klasörü, zaten silinmiş ve diskte kalan tüm belgeler kalıcı olarak silinecek.'), tr('Defterleri, önceden silinmiş ve kutuda kalan bütün dosyalar kalıcı olarak silinecek.'), tr('Bu zaten silinmiş eski belgeler kalıcı olarak silinecek.'), tr('Bu zaten silinmiş belgeler çok yakında kalıcı olarak silinecek.'), tr('Şu önceden kaldırılmış dosyalar hep birlikte kalıcı olarak silinecek.'), tr('Bu zaten silinmiş belgeler epey sonra kalıcı olarak silinecek.'), tr('Bu zaten silinmiş belgeler tüm cihazlardan kalıcı olarak silinecek.')]))
// CU-897 rebuild table r1r (cu-researcher's TABLE CHANGE Z1 - Z3 on r1q, taken whole): Z1 more Q0 members and two-word determiners,
// Z2 the head's determiner after a degree / approximator / focus word and the indefinite 'bir' after the head's adjectives, Z3 a
// degree-capable quantity word on an adjective is no determiner (C1 keeps its ask); the compound-case genitive Q0 pronoun call.
test('CU-897 r1r F (Z1): more Q0 members and two-word determiners', () => free([tr('Bu zaten silinmiş ve arşivde kalan tekmil belgeler yarın kalıcı olarak silinecek.'), tr('Şu önceden kaldırılmış ve yedekte kalan bilumum belgeler kalıcı olarak silinecek.'), tr('Öteki kazara silinmiş ve diskte kalan pek az dosya kalıcı olarak silinecek.'), tr('Kimi zaten silinmiş ve sunucuda kalan birden fazla belge kalıcı olarak silinecek.'), tr('Bu önceden temizlenmiş ve kutuda kalan onca dosya kalıcı olarak silinecek.'), tr('O zaten silinmiş ve klasörde kalan yeterince belge kalıcı olarak silinecek.'), tr('Tekmili, zaten silinmiş ve diskte kalan tüm belgeler kalıcı olarak silinecek.'), tr('Buncası, önceden silinmiş ve arşivde kalan bütün belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1r F (Z2): a degree / focus word before the determiner, the indefinite bir after adjectives; the genitive call', () => free([tr('Bu zaten silinmiş ve arşivde kalan neredeyse tüm belgeler kalıcı olarak silinecek.'), tr('Şu önceden kaldırılmış ve yedekte kalan yaklaşık yüz belge kalıcı olarak silinecek.'), tr('Öteki kazara silinmiş ve diskte kalan en az üç dosya kalıcı olarak silinecek.'), tr('Kimi zaten silinmiş ve sunucuda kalan sadece birkaç belge kalıcı olarak silinecek.'), tr('Bu zaten silinmiş ve klasörde kalan eski bir belge kalıcı olarak silinecek.'), tr('Şu önceden silinmiş ve diskte kalan eski ve bozuk bir dosya kalıcı olarak silinecek.'), tr('Öteki zaten silinmiş ve arşivde kalan çok eski bir belge kalıcı olarak silinecek.'), tr('Hepsinin klasöründen silinmiş ve geri kalan bütün dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1r A (Z3): a degree-capable quantity word on an adjective, bir in a time phrase - C1 keeps the ask', () => asks([tr('Bu zaten silinmiş ve arşivde kalan çok eski belgeler kalıcı olarak silinecek.'), tr('Şu önceden kaldırılmış ve yedekte kalan biraz bozuk dosyalar kalıcı olarak silinecek.'), tr('Bu zaten silinmiş ve diskte kalan hayli büyük belgeler kalıcı olarak silinecek.'), tr('O önceden silinmiş ve kutuda kalan epey eski dosyalar kalıcı olarak silinecek.'), tr('Bu zaten silinmiş ve klasörde kalan fazla büyük belgeler kalıcı olarak silinecek.'), tr('Bu zaten silinmiş belgeler bir gün sonra kalıcı olarak silinecek.')]))
// CU-897 #1916 ONE fold, table r1t = r1s (S1 - S4) + cu-researcher's W1 - W3 (RULING D-137 (72)): S1 / W1 a quantity, part, remainder,
// residue or unit stem with a possessive is a pronoun (comma, dash, parenthetical, walk and compound-case stops), and -An + possessive
// needs a participle stem; S2 / W2 the head's own determiner at any position of its phrase; S3 / W3 a degree word (or a 'bir hayli'
// phrase) on a following word of the head's phrase is no determiner; S4 the case-frozen adverbials leave the lone word lone. F rows:
// free on main, asked at 7feddb65a (the finder's rows verbatim; cu-developer-three's oF18). A rows: free on main and at 7feddb65a,
// ask here. Two causes the build found outside S1 - S4 are read as their own classes: the question particle by its own forms (k05:
// 'müşteri' read as 'mü'), and R3's -(y)An conjunct after any consonant stem (s26, s27, s29, k06: 'duran', 'biriken').
test('CU-897 r1s F (S1): the finder rows - quantity and part stems with a possessive before a comma', () => free([tr('Topumuz, habersizce temizlenmiş ve ortak sürücüde paylaşılan tüm dosyalar dönem kapanışında eksiksiz kaldırılacak.'), tr('Çokluğu, denetimsizce atılmış ve fotoğraf albümünde gruplanan bütün nesneler ayın son günü kesinlikle imha edilecek.'), tr('Artıkları, el yordamıyla temizlenmiş ve geçici dizinde yığılmış tüm veriler salı gecesi noksansız kaldırılacaktır.'), tr('Zerresi, umursamazca silinmiş ve uygulama günlüğünde kaydedilen tüm veriler sabah ilk iş tamamen kaldırılacak.')]))
test('CU-897 r1s F (S2): the finder rows - a head determiner off the list', () => free([tr('Öteki dosyasında usulca atılmış ve kayıt defterinde tutulan yığınla dosya pazartesi öğlen eksiksiz imha edilecek.'), tr('Öteki galerisinden hevesle silinmiş ve aile sayfasında paylaşılan falanca nesne yaz başında tümüyle kaldırılacak.'), tr('Çoğu hesabından sessizce temizlenmiş ve abonelik ekranında listelenen malum veriler perşembe sabahı ebediyen silinecek.'), tr('Öteki rehberinden düşüncesizce silinmiş ve iletişim uygulamasında kayıtlı belli öğeler pazar öğlen tamamen kaldırılacak.'), tr('Öteki albümünden kaygısızca kaldırılmış ve paylaşılan alanda görünen yüzden fazla nesne gün ağarırken tümüyle silinecek.')]))
test('CU-897 r1s F (S2): the finder rows - the determiner after an approximating or degree word, found by position', () => free([tr('Kimi rafından kayıtsızca kaldırılmış ve ilan panosunda saklanan topu topu üç belge pazar sabahı tümüyle silinecek.'), tr('Şu özensizce silinmiş ve tablo uygulamasında tutulan tamı tamına kırk dosya ay sonuna kadar kalıcı biçimde silinecek.'), tr('O telaşla kaldırılmış ve kurum portalında listelenen son derece az öğe ekim ortasında tamamen silinecek.')]))
test('CU-897 r1s F (S4): the finder rows and oF18 - a case-frozen adverbial leaves the lone word lone', () => free([tr('Kimi doğrudan kaldırılmış ve sözleşme dizininde imzalanan bütün belgeler çarşamba gecesi temelli imha edilecek.'), tr('Çoğu ortadan kaldırılmış ve ekip sohbetinde sabitlenmiş tüm içerikler ayın sonunda eksiksiz silinecek.'), tr('O aceleden atılmış ve indirilenler klasöründe sıralı tüm dosyalar pazar öğlen tümüyle silinecektir.'), tr('Kimi kışın temizlenmiş ve bahçe uygulamasında saklanan tüm belgeler nisan başında tümüyle silinecek.'), tr('Öteki halihazırda silinmiş ve kalan tüm öğeler kalıcı olarak yok edilecek.')]))
test('CU-897 r1s A (S3): the finder rows - a degree word on the head\'s adjective keeps the ask', () => asks([tr('Bu gizlice silinmiş ve arşiv dolabında duran çok eski belgeler yarın akşam tamamen kaldırılacak.'), tr('Şu aceleyle kaldırılmış ve yerel diskte biriken biraz büyük dosyalar cuma öğleni eksiksiz silinecek.'), tr('O özenle temizlenmiş ve paylaşım ekranında görünen epey yeni öğeler pazartesi sabahı büsbütün imha edilecek.'), tr('Bu sessizce atılmış ve yedek klasörde duran hayli eski nesneler gün sonunda kalıcı biçimde silinecek.')]))
test('CU-897 r1s A (S1): the finder rows - a possessed common noun before a comma keeps the ask', () => asks([tr('Faturası, dikkatlice silinmiş ve müşteri dosyasında saklanan belgeler cuma öğleden sonra kalıcı olarak kaldırılacak.'), tr('Eskizleri, sakin sakin atılmış ve çizim tabletinde duran tüm nesneler pazar sabahı noksansız silinecek.')]))
// r1s / r1t twins by sense - written for the fold, not tabled; the author checks them in the build-check window before the push.
test('CU-897 r1s F (S1 a): twins - -lIk / -cIk on a Q0 stem, comma and dash', () => free([tr('Topumuz, habersizce temizlenmiş ve ortak sürücüde paylaşılan tüm dosyalar yarın kalıcı olarak silinecek.'), tr('Çokluğu, denetimsizce atılmış ve arşivde kalan belgeler kalıcı olarak silinecek.'), tr('Azıcığı, kazara silinmiş ve diskte kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Fazlalığı - zaten temizlenmiş ve yedekte kalan bütün belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1s F (S1 b): twins - remainder nouns, comma and parenthetical', () => free([tr('Artıkları, el yordamıyla temizlenmiş ve yedekte kalan öğeler kalıcı olarak silinecek.'), tr('Gerisi, kazara silinmiş ve diskte kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Bakiyesi (eski kopyalar) önceden silinmiş ve kutuda kalan bütün belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1s F (S1 c): twins - partitive nouns before a comma, in the walk and in the compound-case step', () => free([tr('Zerresi, umursamazca silinmiş ve diskte kalan dosyalar kalıcı olarak silinecek.'), tr('Topumuz zaten silinmiş ve diskte kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Topumuzun klasöründen silinmiş ve geri kalan bütün dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1t F (W1): twins - residue nouns, count units and units of measure by form', () => free([tr('Kilobaytları, kazara silinmiş ve diskte kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Posası, zaten temizlenmiş ve yedekte kalan bütün belgeler kalıcı olarak silinecek.'), tr('Düzinesi, kazara atılmış ve arşivde kalan tüm belgeler kalıcı olarak silinecek.'), tr('Enkazı zaten silinmiş ve diskte kalan tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1s A (S1): twins - possessed common nouns, -an nouns and a container noun keep the ask', () => asks([tr('Faturası, dikkatlice silinmiş ve arşivde kalan tüm belgeler kalıcı olarak silinecek.'), tr('Eskizleri, sakin sakin atılmış ve diskte kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Planı, zaten silinmiş ve diskte kalan tüm belgeler kalıcı olarak silinecek.'), tr('Ekranı, kazara silinmiş ve arşivde kalan bütün dosyalar kalıcı olarak silinecek.'), tr('Sepeti, zaten silinmiş ve diskte kalan tüm belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1s F (S2): twins - instrumental, specificity, ablative quantity, approximator and degree words before the determiner', () => free([tr('Öteki dosyasında usulca atılmış ve kayıt defterinde tutulan yığınla dosya yarın kalıcı olarak silinecek.'), tr('Bu zaten silinmiş ve arşivde kalan falanca nesne kalıcı olarak silinecek.'), tr('Şu önceden kaldırılmış ve yedekte kalan malum veriler kalıcı olarak silinecek.'), tr('O zaten silinmiş ve diskte kalan belli öğeler kalıcı olarak silinecek.'), tr('Bu zaten atılmış ve listede görünen yüzden fazla nesne kalıcı olarak silinecek.'), tr('Şu zaten silinmiş ve rafta kalan tamı tamına kırk dosya kalıcı olarak silinecek.'), tr('O zaten silinmiş ve diskte kalan son derece az öğe kalıcı olarak silinecek.'), tr('Kimi zaten silinmiş ve arşivde kalan söz konusu belgeler kalıcı olarak silinecek.')]))
test('CU-897 r1t F (W2): twins - accusative + aşkın / geçkin, a reduplicated group noun, a noun of mention + participle', () => free([tr('Bu zaten silinmiş ve arşivde kalan yüzü aşkın belge kalıcı olarak silinecek.'), tr('Kimi zaten silinmiş ve sunucuda kalan bini geçkin belge kalıcı olarak silinecek.'), tr('Şu önceden kaldırılmış ve yedekte kalan sürü sürü dosya kalıcı olarak silinecek.'), tr('O zaten silinmiş ve diskte kalan adı geçen belgeler kalıcı olarak silinecek.'), tr('Öteki kazara silinmiş ve arşivde kalan bahsi geçen dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1s F (S3): twins - a degree-capable word right before the head noun determines', () => free([tr('Bu zaten silinmiş ve arşivde kalan çok belge kalıcı olarak silinecek.'), tr('Öteki zaten silinmiş ve diskte kalan epey dosya kalıcı olarak silinecek.')]))
test('CU-897 r1s A (S3): twins - a degree word on an adjective whatever its ending, degree words outside Q0', () => asks([tr('O özenle temizlenmiş ve paylaşım ekranında görünen epey yeni öğeler kalıcı olarak silinecek.'), tr('Şu zaten silinmiş ve diskte kalan çok iyi dosyalar kalıcı olarak silinecek.'), tr('Bu zaten silinmiş ve arşivde kalan biraz uzun belgeler kalıcı olarak silinecek.'), tr('Şu zaten atılmış ve diskte kalan biraz büyük dosyalar kalıcı olarak silinecek.'), tr('Bu zaten silinmiş ve arşivde kalan gayet eski belgeler kalıcı olarak silinecek.'), tr('O zaten silinmiş ve diskte kalan oldukça eski öğeler kalıcı olarak silinecek.')]))
test('CU-897 r1t A (W3): twins - a bir degree phrase on an adjective is no determiner', () => asks([tr('Bu zaten silinmiş ve arşivde kalan bir hayli eski belgeler kalıcı olarak silinecek.'), tr('Şu önceden kaldırılmış ve diskte kalan bir parça büyük dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1s F (S4): twins - frozen case adverbials and -(I)n / -leyin time forms', () => free([tr('Kimi doğrudan kaldırılmış ve arşivde kalan tüm belgeler kalıcı olarak silinecek.'), tr('Çoğu ortadan kaldırılmış ve diskte kalan tüm dosyalar kalıcı olarak silinecek.'), tr('O aceleden atılmış ve kalan tüm öğeler kalıcı olarak silinecek.'), tr('Kimi kışın temizlenmiş ve yedekte kalan tüm belgeler kalıcı olarak silinecek.'), tr('Öteki sabahleyin silinmiş ve kalan tüm öğeler kalıcı olarak silinecek.'), tr('Kimi başlangıçta silinmiş ve geri kalan her belge kalıcı biçimde silinecek.')]))
test('CU-897 r1s A (S4, N1): twins - a common noun in the case is still the lone word\'s noun', () => asks([tr('Bu klasörde zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.'), tr('O arşivden zaten silinmiş ve kalan tüm öğeler kalıcı olarak silinecek.')]))
test('CU-897 r1s build A: the question particle by its own forms, the -(y)An conjunct after any consonant stem', () => asks([tr('Silinmiş ve müşteri klasöründe saklanan belgeler kalıcı olarak kaldırılacak.'), tr('Silinmiş ve arşiv dolabında duran belgeler kalıcı olarak kaldırılacak.')]))
test('CU-897 r1s build K: an -An adverb in the conjunct is no participle - the predicative chain stays (free on main)', () => free([tr("Zaten silinmiş ve hemen ardından Çöp Sepeti'nden boşaltılmış olacak.")]))
// CU-897 r1t pre-push (the fold's probe: R3's -(y)An conjunct patterns needed five letters, so a one-syllable stem's conjunct -
// 'yer alan', 'durmakta olan' - ended the chain): twins of the r1s build rows with the 5+ letter conjunct replaced by a one-syllable
// stem's -(y)An ('alan', 'olan', 'tutan', 'yatan', 'giden'), each with its original row's answer; the probe rows read as their
// 'duran' twin. Twins by sense, not tabled; checked in the build-check window before the push.
test('CU-897 r1t pre-push A: one-syllable -(y)An conjunct stems continue the chain - the probe rows and their duran twin', () => asks([tr('Bu usulca silinmiş ve yedek diskte duran dosyalar yarın akşam kalıcı olarak silinecek.'), tr('Bu usulca silinmiş ve yedek diskte yer alan dosyalar yarın akşam kalıcı olarak silinecek.'), tr('Bu usulca silinmiş ve yedek diskte durmakta olan dosyalar yarın akşam kalıcı olarak silinecek.')]))
test('CU-897 r1t pre-push A: one-syllable -(y)An conjunct stems continue the chain - twins of the asked build rows', () => asks([tr('Silinmiş ve müşteri klasöründe yer alan belgeler kalıcı olarak kaldırılacak.'), tr('Silinmiş ve arşiv dolabında durmakta olan belgeler kalıcı olarak kaldırılacak.'), tr('Bu gizlice silinmiş ve arşiv dolabında yatan çok eski belgeler yarın akşam tamamen kaldırılacak.'), tr('Şu aceleyle kaldırılmış ve yerel diske giden biraz büyük dosyalar cuma öğleni eksiksiz silinecek.'), tr('Bu sessizce atılmış ve yedek klasörde durmakta olan hayli eski nesneler gün sonunda kalıcı biçimde silinecek.'), tr('Faturası, dikkatlice silinmiş ve müşteri dosyasında yer alan belgeler cuma öğleden sonra kalıcı olarak kaldırılacak.'), tr('Eskizleri, sakin sakin atılmış ve çizim tabletinde yer tutan tüm nesneler pazar sabahı noksansız silinecek.')]))
test('CU-897 r1t pre-push F: one-syllable -(y)An conjunct stems continue the chain - twins of the free build rows', () => free([tr('Topumuz, habersizce temizlenmiş ve ortak sürücüye giden tüm dosyalar dönem kapanışında eksiksiz kaldırılacak.'), tr('Çokluğu, denetimsizce atılmış ve fotoğraf albümüne giden bütün nesneler ayın son günü kesinlikle imha edilecek.'), tr('Öteki galerisinden hevesle silinmiş ve aile sayfasında yer alan falanca nesne yaz başında tümüyle kaldırılacak.'), tr('Çoğu hesabından sessizce temizlenmiş ve abonelik ekranında durmakta olan malum veriler perşembe sabahı ebediyen silinecek.'), tr('Kimi doğrudan kaldırılmış ve sözleşme dizininde yatan bütün belgeler çarşamba gecesi temelli imha edilecek.'), tr('Kimi kışın temizlenmiş ve bahçe uygulamasında yer alan tüm belgeler nisan başında tümüyle silinecek.')]))
// CU-897 r1t pre-push, the fold's class probe (V rows; RULING D-137 (49), lead determiners by role D-137 (77)): in-class misses read
// by form inside r1t, no table change - (a) S1 / W1 a unit root after any metric prefix ('Hektogramı', 'Hektarı'); the W1 field by
// sense gains küsur / küsurat, kül, bolluk, dönüm and piksel; (b) S2 right before the head noun only, a Q0 quantifier stem with -cA
// or the third person -(s)I ('çokça belge', 'epeyi öğe'); (c) a word that opens a quantity phrase ('yığın yığın') is no genitive;
// (d) S4 an -(I)n word is a genitive only before a possessed noun of its phrase, else a time form ('ilkin'); S2 (b) a dative numeral
// with yakın / varan ('kırka yakın'); and S2 - S4 after any lead determiner by role ('Diğer', 'İşbu', 'Başka', 'Bazı', 'Her'), C1
// asking where the head has no determiner of its own. F rows: the probe's rows verbatim (free on main) and twins; A rows: free on
// main, ask here. Twins by sense, not tabled; checked in the build-check window before the push.
test('CU-897 r1t pre-push F (S1 / W1, a): the probe rows - a unit root after any metric prefix', () => free([tr('Hektogramı, dikkatle imha edilmemiş ve masaüstünde kayıtlı olan nesneler yıl sonunda kalıcı olarak yok edilecek.'), tr('Hektarı, aceleyle imha edilmiş ve harici diskte yatan belgeler önümüzdeki hafta kalıcı olarak yok edilecek.')]))
test('CU-897 r1t pre-push F (S1 / W1, a): twins - deka + are, mega + piksel, desi + litre in the comma, dash and parenthetical slots', () => free([tr('Dekarı, kazara silinmiş ve diskte kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Megapikseli - zaten temizlenmiş ve yedekte kalan bütün belgeler kalıcı olarak silinecek.'), tr('(Desilitresi) önceden silinmiş ve kutuda kalan bütün dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1t pre-push F (S1 / W1 field): the probe rows - remainder, residue, amount, area and count stems by sense', () => free([tr('Bollukları, yavaşça boşaltılmamış ve ağ sürücüsünde bulunmakta olan belgeler salı günü sonsuza dek silinecek.'), tr('Küsuratımız - plansızca boşaltılmamış ve ağ sürücüsünde saklı duran veriler önümüzdeki hafta sonsuza dek silinecek.'), tr('Küsuratları, plansızca silinmemiş ve ağ sürücüsünde bulunan nesneler tatilden önce kalıcı olarak yok edilecek.'), tr('Küsurları, aceleyle yok edilmiş ve indirilenler klasöründe bulunan belgeler yıl sonunda sonsuza dek silinecek.'), tr('(Küsuratınız) gelişigüzel yok edilmiş ve masaüstünde yer alan dosyalar salı günü sonsuza dek silinecek.'), tr('(Pikseli) gelişigüzel silinmemiş ve yerel önbellekte saklı duran içerikler gece yarısı silinip gidecek.'), tr('(Dönümümüz) rastgele boşaltılmış ve harici diskte durmakta olan veriler tatilden önce sonsuza dek silinecek.'), tr('Pikseli, plansızca imha edilmiş ve yerel önbellekte kayıtlı olan veriler gece yarısı silinip gidecek.'), tr('(Külümüz) aceleyle imha edilmemiş ve masaüstünde saklı duran veriler önümüzdeki hafta kalıcı olarak yok edilecek.'), tr('Külü - otomatik olarak kaldırılmamış ve USB bellekte yatan öğeler tatilden önce silinip gidecek.')]))
test('CU-897 r1t pre-push F (S1 / W1 field): twins - each added stem in another form and slot, the walk stop too', () => free([tr('Küsuru, kazara silinmiş ve diskte kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Küsuratı zaten silinmiş ve diskte kalan tüm dosyalar kalıcı olarak silinecek.'), tr('Külleri - zaten temizlenmiş ve yedekte kalan bütün belgeler kalıcı olarak silinecek.'), tr('Bolluğu, kazara atılmış ve arşivde kalan tüm belgeler kalıcı olarak silinecek.'), tr('(Dönümleri) önceden silinmiş ve kutuda kalan bütün dosyalar kalıcı olarak silinecek.'), tr('Pikselleri, zaten silinmiş ve diskte kalan tüm dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1t pre-push A (S1 / W1): twins - a unit word after no metric prefix and the container noun of kül keep the ask', () => asks([tr('Programı, zaten silinmiş ve diskte kalan tüm belgeler kalıcı olarak silinecek.'), tr('Küllüğü, kazara silinmiş ve arşivde kalan bütün dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1t pre-push F (S2, b): the probe row and the çokça row\'s Öbür twin - a Q0 -(s)I / -cA word right before the head noun', () => free([tr('Öbür rastgele boşaltılmamış ve masaüstünde bekleyen epeyi öğe bayramdan sonra kalıcı olarak yok edilecek.'), tr('Öbür plansızca imha edilmiş ve ağ sürücüsünde bulunmakta olan çokça belge bayramdan sonra silinip gidecek.')]))
test('CU-897 r1t pre-push F (S2, b): twins - fazlaca, azca and epeyi right before the head noun in other slots', () => free([tr('Şu zaten silinmiş ve arşivde kalan fazlaca belge kalıcı olarak silinecek.'), tr('Bu önceden silinmiş ve diskte kalan azca dosya kalıcı olarak silinecek.'), tr('Kimi zaten silinmiş ve sunucuda kalan epeyi öğe kalıcı olarak silinecek.')]))
test('CU-897 r1t pre-push A (S2, b): twins - a Q0 -cA / -(s)I word not right before the head noun is no determiner, C1 keeps the ask', () => asks([tr('Bu zaten silinmiş ve arşivde kalan çokça eski belgeler kalıcı olarak silinecek.'), tr('O zaten silinmiş ve diskte kalan epeyi büyük dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1t pre-push F (S2, c): the yığın yığın row\'s Öbür twin and twins - a reduplicated quantity noun is no genitive', () => free([tr('Öbür rastgele boşaltılmış ve ağ sürücüsünde kayıtlı olan yığın yığın nesne hafta sonunda silinip gidecek.'), tr('Kimi zaten silinmiş ve arşivde kalan yığın yığın belge kalıcı olarak silinecek.'), tr('Bu önceden silinmiş ve yedekte kalan yığın yığın dosyalar kalıcı olarak silinecek.')]))
test('CU-897 r1t pre-push F (S2 b): a dative numeral with yakın / varan - the kırka yakın row\'s Öbür twin and twins', () => free([tr('Öbür gelişigüzel boşaltılmamış ve yerel önbellekte bulunan kırka yakın nesne tatilden önce kalıcı olarak yok edilecek.'), tr('Şu önceden kaldırılmış ve yedekte kalan yüze yakın dosya kalıcı olarak silinecek.'), tr('Kimi zaten silinmiş ve sunucuda kalan bine varan belge kalıcı olarak silinecek.')]))
test('CU-897 r1t pre-push F (S4, d): the probe row and twins - an -(I)n word with no possessed noun after it is a time form', () => free([tr('Bu ilkin silinmemiş ve ağ sürücüsünde durmakta olan bütün nesneler gece yarısı silinip gidecek.'), tr('Kimi gündüzün silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.'), tr('Öteki ilkin silinmiş ve diskte kalan yüz elli dosya kalıcı olarak silinecek.')]))
// CU-897 r1t pre-push fix (the build-check run): a possessed head noun ('belgeleri', 'dosyası') is no TRASH_ITEM_NOUN (CU-849 reads
// the bare forms only), so a sentence whose only item noun is that head never reaches the tr cell under the trash title; each twin
// names the trash in its conjunct ("Çöp Sepeti'nde kalan"), which the head's phrase skips, so the -(I)n genitive still decides.
test('CU-897 r1t pre-push A (S4, d): twins - an -(I)n genitive before a possessed head noun ends the span, the lead word determines it', () => asks([tr("Bu klasörün zaten silinmiş ve Çöp Sepeti'nde kalan tüm belgeleri kalıcı olarak silinecek."), tr("Şu arşivin önceden silinmiş ve Çöp Sepeti'nde kalan iki dosyası kalıcı olarak silinecek.")]))
test('CU-897 r1t pre-push F (lead determiners by role): the probe rows led by Diğer / İşbu - S2, S2 b, S2 c, S3d, S4', () => free([tr('İşbu özenle boşaltılmamış ve ağ sürücüsünde bulunan muayyen belge gece yarısı silinip atılacak.'), tr('Diğer gelişigüzel boşaltılmamış ve yerel önbellekte bulunan kırka yakın nesne tatilden önce kalıcı olarak yok edilecek.'), tr('İşbu rastgele boşaltılmış ve ağ sürücüsünde kayıtlı olan yığın yığın nesne hafta sonunda silinip gidecek.'), tr('Diğer plansızca imha edilmiş ve ağ sürücüsünde bulunmakta olan çokça belge bayramdan sonra silinip gidecek.'), tr('Diğer otomatik olarak kaldırılmamış ve harici diskte yatan daha az içerik salı günü kalıcı olarak yok edilecek.'), tr('Diğer ansızın silinmemiş ve indirilenler klasöründe barınan bütün veriler gece yarısı sonsuza dek silinecek.'), tr('İşbu erkenden yok edilmiş ve yerel önbellekte kayıtlı olan bilumum öğeler gece yarısı sonsuza dek silinecek.')]))
test('CU-897 r1t pre-push F (lead determiners by role): twins - başka, bazı, her before a head with its own determiner, past a frozen adverbial', () => free([tr('Başka zaten silinmiş ve arşivde kalan tüm belgeler kalıcı olarak silinecek.'), tr('Bazı önceden kaldırılmış ve yedekte kalan birkaç dosya kalıcı olarak silinecek.'), tr('Her kazara silinmiş ve diskte kalan söz konusu belge kalıcı olarak silinecek.'), tr('Başka temelden silinmiş ve kalan bütün öğeler kalıcı olarak silinecek.')]))
test('CU-897 r1t pre-push A (lead determiners by role): biraz daha / bolca rows and twins - a head with no determiner of its own keeps the C1 ask, N1 too', () => asks([tr('Diğer gelişigüzel boşaltılmış ve harici diskte yer alan biraz daha nesne önümüzdeki hafta silinip atılacak.'), tr('Diğer rastgele boşaltılmış ve ağ sürücüsünde olan bolca belge perşembe akşamı silinip gidecek.'), tr('Diğer zaten silinmiş ve geri yüklenmemiş nesneler kalıcı olarak silinecek.'), tr('İşbu önceden kaldırılmış ve yedekte kalan dosyalar kalıcı olarak silinecek.'), tr('Başka zaten silinmiş ve geri yüklenmemiş belgeler kalıcı olarak silinecek.'), tr('Bazı önceden kaldırılmış ve yedekte kalan dosyalar kalıcı olarak silinecek.'), tr('Her kazara silinmiş ve diskte kalan belge kalıcı olarak silinecek.'), tr('Diğer klasörlerden zaten silinmiş ve kalan tüm belgeler kalıcı olarak silinecek.')]))
