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
// Narrowed to table r4a (RULING D-137 (157); table r4 = r3a + B0 with the author's answers A1 - A5, TABLE OK r4a, the policy
// owner's concur (1) - (5)). B0, a positive closed slot form: a member 2 borrows (verbless or verb-led) only when member 1, from the
// sentence start to V1 and V1's noun phrase, is exactly S + A + M in a listed order - S (a) none (es / pt / it), (b) one singular
// subject pronoun of the arm, (c) one determiner group + exactly one word (article, possessive, article + possessive, or the fr
// ce / cet / cette / ces - a demonstrative that can stand as a pronoun opens no S (c)); A one auxiliary of main's pending classes
// or none with a simple-future V1; M the first marker - and V1's noun phrase is exactly NP LEAD + one noun. Orders: en S A M V1 (A
// may close after M); es / pt / it S M V1, S A M V1, S M A V1; fr S ne V1 pas M, S A M V1, Non seulement S V1. Outside by role, at
// main's answer:
// O1 adverb, O2 connective / particle, O3 comma / dash / bracket, O4 fronted adjunct, O5 any other subject (plural pronoun included,
// A4), O6 clitic / object pronoun before V1, O7 the fr orders 'S ne A pas M V1' and 'S M V1' (A1 / A3), O8 an adjective or a de /
// di / of chain in member 1's noun phrase (A2). The closed sets are whole by form, in any letter case, NFKC with the invisibles out;
// an unaccented look-alike is no pronoun; NP LEAD takes every form of its words ('cada', 'todo el', 'tout le' ...). Bound: main free
// -> ask exactly the 47 B0 CLASS rows (900-X08, an own-subject member, asks as written), U44, r4-Sc-pt, b1-C-33 and the 'cada'
// twins, both routes; ask -> free none; every other row at main's answer. The CLASS (r4a) rows below are B0's exact form (want
// ask); the r4a OUT rows carry main's cell.
// Narrowed to table r5 (RULING D-137 (165); table r5 = r4a with its two widths K1 and K2 moved to KEEP-MAIN by positive closed form,
// D out of scope; TABLE OK 1515Z, the policy owner's concur (1) - (6)). K1, S (c): a possessive group (a possessive, or an article +
// a possessive) + one noun in every arm, or an article + one NAME - in es / pt / it an article-only group needs its noun to be a NAME
// (by letter case only, NFKC with the invisibles out: the first letter upper-case, the second character a lower-case letter; 'MAC',
// 'OS', 'iCloud', 'macOS' are no names, a Title-Case common noun is one), in en / fr an article + any noun stays S (c). K2, NP LEAD:
// a universal or distributive alone, or + the DEFINITE article only; a universal + an indefinite article is no NP LEAD, in member 1's
// noun phrase and in a verbless member 2 (C-N1). D: a
// demonstrative that can stand as a pronoun opens no S (c), as in r4a. Bound: main free -> ask exactly the r4a IN rows (unchanged)
// and the 14 r5-i rows, both routes; ask -> free none; every K1 / K2 / D row and every other row at main's answer (the r5-k rows
// are free on code main 24e9d6785 in the cu-verifier's premise repro). Disclosed costs, at main's answer: an es / pt / it
// article-only common-noun subject, and all-capitals text. No r4a row moves: its 11 es / pt / it article-only S (c) CLASS rows
// carry the name 'Mac'.
// Narrowed to table r6a (RULING D-137 (167); table r6 = r5 + K2's positive closed form in every noun-phrase-lead slot, TABLE OK
// 1921Z, the policy owner's concur (1) - (6), TABLE CHANGE 1954Z = r6a). K2 (r6), in both slots - member 1's object and a verbless
// member 2's head: a universal or distributive of r5's lists alone, or + ONE definite article (en the; es el / la / los / las; pt
// o / a / os / as; it il / lo / la / i / gli / le; fr le / la / les), directly before the noun word. Any other word between them - a
// possessive, demonstrative, indefinite article, partitive, adjective, numeral or an elided l' - keeps main's answer; the elided l'
// is not named (concur (1)), so it keeps main's answer, disclosed. Member 1 as r5. Bound: main free -> ask exactly the IN cells free
// on main (the r4a IN rows, the 14 r5-i rows and the 7 r6-i2m premise rows fr-1, es-1, es-2, pt-1, pt-2, it-1, it-2), both routes;
// ask -> free none; every other cell at main's answer - every K1 / K2 / D, KEEP-MAIN and r4a KEEP / OUTSIDE row, and r6-i2m-en-1 /
// en-2, which ask on main. Outside K2 (no universal of r5's lists): en 'everything' / 'both' and pt 'tudo' heads read as in r5.
// Narrowed to table r6b (RULING D-137 (169); table r6b = r6a + TABLE ANSWER 2129Z by name, TABLE OK 2232Z, the policy owner's
// concur (1) - (6); code main aad7776830c5). K2 in both NP-LEAD slots (member 1's object, a verbless member 2's head): (a) ALONE
// directly before the noun - only every, each, cada, ogni, chaque and the plurals all, todos / todas, tutti / tutte, tous / toutes;
// (b) + ONE definite article (en the; es el la los las; pt o a os as; it il lo la i gli le; fr le la les) directly before the noun
// - any of them, the singular included (todo el / toda la, todo o / toda a, tutto il / lo / tutta la, tout le / toute la).
// KEEP-MAIN by name, both members: a singular universal ALONE (todo / toda / tutto / tutta / tout / toute + noun); the cardinal one
// after the universal (en one, es uno / una); any other word between, l' included. Bound: free -> ask exactly the IN cells free on
// main (both routes); ask -> free 0; every KEEP-MAIN / want-main row and every other cell at main's answer. r6b adds no IN row: the
// IN cells stay the r4a IN rows, the 14 r5-i rows and r6a's 7 IN rows (the cu-verifier's premise repro on aad7776830c5, 23:15Z).
// Widened by table r7 (RUN DECISION 1401Z; table r7 = r6b as merged + four closed sets, TABLE OK 1210Z, the policy owner's concur
// (1) - (6); code main 9d6e3f6e92e7). The four sets act only in B0's slot reader for a verbless member 2 (C-N1's np member); a
// bare-infinitive member keeps r6b's B0, a member with its own finite verb is read as written. K1A (es / pt / it, member 1's
// subject): an article of S (c)'s SINGULAR set by name (table r7a: es el, la, un, una; pt o, a, um, uma; it il, lo, la, l', un,
// uno, una, un' - l' / un' with no space after) + ONE agent noun, any letter case - es sistema, programa,
// aplicación, app, herramienta, servicio, proceso, tarea; pt sistema, programa, aplicativo, aplicação, app, ferramenta, serviço,
// processo, tarefa; it sistema, programma, applicazione, app, strumento, servizio, processo, attività (one for one from main's
// agent nouns). N1A (member 1's V1 object; es / pt / it / fr; for this borrow it replaces A2 / O8 and C-N2's phrase): exactly (i) a
// determiner group (article, possessive, demonstrative, article + possessive) + two W - the noun and ONE word directly before or
// after it; or (ii) NP LEAD (that group, K2 (a) or (b)) + W + ONE L1 + (one group word) + W; W is r3a's noun word, never the
// cardinal one after K2. L1 (N1A (ii) only): es de, del; pt de, da, do, das, dos; it di, del, dello, della, dei, degli, delle,
// dell'; fr de, du, des, d'. FO7 (fr, member 1's order): S M V1, S M A V1, S ne A pas M V1 join B0's three; S il / elle / on or
// S (c); A, M, V1 as B0. KEEP-MAIN by name: a K1A noun plural, after D or with a second word; any other common noun; in V1's object
// two added words, W + L1 together, two links, a preposition outside L1, a word between K2 and its noun, the cardinal one; any other
// fr order (Non seulement S A V1 too); every en row; every bare-infinitive member 2. Bound: free -> ask exactly the 22 A rows (8 r6b
// rows re-wanted by name, 14 new) and the held-out cells sorted inside, both routes; ask -> free 0; every other row at main's answer
// (the 11 r7 edge rows free on main in the cu-verifier's premise repro 13:59:44Z, both routes). Concur (4) rows below (one per K1A
// noun and per L1 word, FO7 S M A V1 with S (b), it l' + a K1A noun, N1A (i) with a possessive and a demonstrative group) want ask by
// form, and the r7 guard rows want main by reading - each measured on code main before the commit.
// Narrowed by table r7a (RULING D-137 (171); r7 with ONE change, TABLE OK 1618Z, the policy owner's concur re-read 16:17:37Z): K1A's
// article slot is S (c)'s singular articles above, by name; S (c)'s plural articles (es los, las, unos, unas; pt os, as, uns, umas;
// it i, gli, le) never form K1A, whatever the noun - the subject is 'a K1A noun plural', KEEP-MAIN by name, also over a noun spelled
// the same in the plural (es / pt / it app, it attività). Every other set, row, bound and the termination as r7. Rows below: the 12
// r7a plural-article rows at main's answer (free on main, both routes, the cu-verifier 16:35Z); the K1A article number guards (the
// singular twins - every singular article of the slot in a row - want ask by form); the r7a guard row (a space after the elided l':
// no K1A, main's answer); and the D1 number guards (TABLE ANSWER 1740Z: B0's S (c), reused in the verbless reader, keeps its
// singular side - a singular determiner over a K1A noun written as a NAME or after a possessive group asks -, while 'a K1A noun
// plural' is refused there by name - (i) a plural article (+ a possessive) + an agent noun, any case, or its plural, (ii) a
// possessive group + an agent noun's plural, (iii) a plural possessive + a noun the same in the plural: main's answer). Each new
// row's main cell is measured on code main before the commit (guard-rows-r7a.tsv).
// Narrowed and widened by table r10a (RULING D-137 (177); table r10a = r10 with the table owner's TABLE CHANGE 1830Z taken whole,
// TABLE OK 1829Z, the policy owner's concur (1) - (8); code main 0761e33c3a03). ONE form joins the verbless reader (C-N1's np
// member), in V1's object only: N2A - NP LEAD (a group word or a K2 quantifier, the cardinal one refused after K2 as r6) + W + L1 +
// (one group word) + W + L1 + (one group word) + W, exactly two links, anchored at the object's end. L1: es de, del; pt de, da, do,
// das, dos; it di, del, dello, della, dei, degli, delle, dell'; fr de, du, des, d'. A group word is an article, possessive or
// demonstrative of the arm - an indefinite article directly before a noun included (es un / una, pt um / uma, it un / uno / una /
// un', fr un / une). W is r3a's noun word (a numeral included) and, in es, never W_ONE_ES - uno / una standing alone as the W token,
// any letter case, in each W slot. r8c / r9a's N1P and S8 stay out. KEEP-MAIN by name: es uno / una standing alone in a W slot; pt
// um / uma, it uno / una / un', fr un / une standing alone in a W slot (main's determiners, never W); three or more links; an added
// word with two links; a preposition outside L1; a word after the last W; every subject the merged reader refuses; every
// bare-infinitive member 2; every en row; every N1P and S8 row. Bound: free -> ask exactly the 5 new A rows, the 28 cited N2A cells
// (AO107 - AO110, cu900r5h /ask/0-1, cu900r7h /near/24-27, r7-e-n1-it-1, cu900r8h /ask/0-11), FU009 / FU012 / FU013 / FU014 and
// cu900r9h /ask/0-19 - 66 cells, both routes; ask -> free 0; every other cell at main's answer. Rows below: the A rows and the cited
// rows (r7-e-n1-it-1 moved here from the r7 edge block; the published held-out sentences) at ask and the N1P / S8 rows at main's
// answer (the cu-verifier's premise repro on 0761e33c3a03, 1929Z); the concur (3) / (7) rows - each excluded word or shape in a KEEP
// twin beside its IN twin, IN by form, KEEP at main's answer by reading; r8c's guard rows of r9a's KEEP-MAIN lines - each new row's
// main cell measured on code main before the commit (guard-rows-r10.tsv).
// Narrowed and widened by table r11b (RULING D-137 (179); table r11b = r11 with the table owner's TABLE CHANGE 0315Z (1) - (6) and
// TABLE CHANGE 0325Z (a) / (b) taken whole, TABLE OK 0324Z, the policy owner's concur (1) - (8); code main 6d52a3662490). Two forms
// join the verbless reader only. N1P, in V1's object: a determiner group (no K2 quantifier) + W + ONE participle + ONE P1 word +
// (one group word) + W, adjacent, anchored at the object's end; W is r3a's noun word and, in es, never W_ONE_ES (uno / una standing
// alone) in either W slot. The participle is one word of letters ending in a CORRELATIVE_PARTICIPLE_SUFFIX member, by form only (an
// adjective with a listed ending included): es / pt -ado, -ada, -ados, -adas, -ido, -ida, -idos, -idas; it -ato, -ata, -ati, -ate,
// -ito, -ita, -iti, -ite, -uto, -uta, -uti, -ute; fr -é, -ée, -és, -ées. P1 (CORRELATIVE_PLACE_LINK, by name): es en; pt em, no, na,
// nos, nas, num, numa, nuns, numas, neste, nesta, nestes, nestas, nesse, nessa, nesses, nessas, naquele, naquela, naqueles,
// naquelas; it in, nel, nello, nella, nei, negli, nelle, nell' (no space after it); fr en, dans. S8, member 1's subject in the
// verbless reader, it only: lui, lei (CORRELATIVE_THIRD_PRONOUN), any letter case. KEEP-MAIN by name: pt nisto / nisso / naquilo
// and fr ès after the participle; a participle off the suffix list; no participle or two participles; a word between W and the
// participle or between the participle and P1; a preposition outside P1; a word after the last W; two group words after P1; a
// determiner as the last W; a K2 head or no head; es uno / una standing alone in a W slot; it loro, egli, ella, essi, esse and fr
// lui as the subject; every refused subject, bare-infinitive member 2 and S V1 M frame (fr 'Il supprimera non seulement ...'); the
// m-onetok rows (a W beginning with uno / una - Unamuno, unanimidad: N2A as merged). Bound: free -> ask exactly 162 cells, both
// routes - r11's 14 rows (28 cells) and 52 cited cells, cu900r10h /near/72-83 (12), b10's 8, r9a's 28 C4 rows (56) and the fresh
// P1 rows (6); ask -> free 0; every other cell at main's answer. Rows below: the seven N1P / S8 rows of r10a's KEEP-MAIN block move
// free -> ask (the only merged wants that move), the A rows ask, and every KEEP twin stays at main's answer measured on code main
// 6d52a3662490, both routes (guard-rows-r11.tsv).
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

// K (r4a, NOT OK at #2510 - outside B0; free on main in the premise repro on code main 5a2f3a3ade20): an adverb (O1), a particle (O2)
// or a parenthetical (O3) between the subject and the first marker fills no slot of B0, so member 2 borrows nothing.
cell([
  ['U66', 'Vaciar', 'Papelera', 'Tu Mac seguramente no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['U70', 'Svuota', 'Cestino', 'Il Mac infatti non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['U75', 'Esvaziar', 'Lixo', 'O Mac, aliás, não só apagará os arquivos, mas também os itens do Lixo.'],
], 'free')

// CLASS (r4a table row, free on main in the premise repro): S (c) article + possessive + one noun, S M V1 - asks.
cell([
  ['r4-Sc-pt', 'Esvaziar', 'Lixo', 'O seu Mac não só apagará os arquivos, mas também os itens do Lixo.'],
], 'ask')

// r4a table rows outside B0, at main's cell (premise repro): O4 a fronted adjunct (free on main); O5 a subject outside (a) - (c) and
// O6 a clitic before V1 (both ask on main - main's ask stays).
cell([
  ['r4-O4-it', 'Svuota', 'Cestino', 'Domani il Mac non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
], 'free')
cell([
  ['r4-O5-en', 'Empty', 'Trash', 'The cleanup tool will not only delete the files but also the items in the Trash.'],
  ['r4-O6-es', 'Vaciar', 'Papelera', 'No solo los eliminará, sino también los elementos de la papelera.'],
], 'ask')

// CLASS (r4a, B0's exact form): one row per B0 order per arm - en S A M V1 (won't / is ... going to; the 'will' row asks on main,
// below); es / pt / it S M V1, S A M V1, S M A V1; fr S ne V1 pas M, S A M V1, Non seulement S V1 - with each S (b) pronoun capitalised (fr 'Il' is held by the CLASS
// rows), S (c) with a bare possessive and with the fr adnominal 'Cet'; each a CLASS frame whose second-member twin asks on main - asks.
cell([
  ['r4a-in-en-1', 'Empty', 'Trash', 'It won\'t only archive the files but also erase everything in the Trash.'],
  ['r4a-in-en-3', 'Empty', 'Trash', 'That is not only going to close the windows but also going to erase everything in the Trash.'],
  ['r4a-in-es-1', 'Vaciar', 'Papelera', 'Él no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r4a-in-es-2', 'Vaciar', 'Papelera', 'Ella va a no solo cerrar la ventana, sino también eliminar los elementos de la papelera.'],
  ['r4a-in-es-3', 'Vaciar', 'Papelera', 'Su equipo no solo va a cerrar la ventana, sino también eliminar los elementos de la papelera.'],
  ['r4a-in-pt-1', 'Esvaziar', 'Lixo', 'Ele não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r4a-in-pt-2', 'Esvaziar', 'Lixo', 'Ela vai não só fechar a janela, mas também apagar os itens do Lixo.'],
  ['r4a-in-pt-3', 'Esvaziar', 'Lixo', 'Seu computador não apenas vai fechar a janela, mas também apagar os itens do Lixo.'],
  ['r4a-in-it-1', 'Svuota', 'Cestino', 'Esso non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r4a-in-it-2', 'Svuota', 'Cestino', 'Essa sta per non solo chiudere la finestra, ma anche cancellare gli elementi nel Cestino.'],
  ['r4a-in-it-3', 'Svuota', 'Cestino', 'Il Mac non solo sta per chiudere la finestra, ma anche cancellare gli elementi nel Cestino.'],
  ['r4a-in-fr-1', 'Vider', 'Corbeille', 'Elle ne supprimera pas seulement les fichiers, mais aussi les éléments de la corbeille.'],
  ['r4a-in-fr-2', 'Vider', 'Corbeille', 'On va non seulement fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
  ['r4a-in-fr-3', 'Vider', 'Corbeille', 'Non seulement elle supprimera les fichiers, mais aussi les éléments de la corbeille.'],
  ['r4a-in-fr-4', 'Vider', 'Corbeille', 'Cet outil va non seulement fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
], 'ask')

// CLASS (r4a NP LEAD, concur (2) / (4)): one inflected form of each universal / distributive word per arm, A5's singular with an
// article ('todo el', 'todo o', 'tutto il', 'tout le', 'all the'), 'cada' in member 1 and in member 2, and an it article +
// possessive ('i tuoi') - asks.
cell([
  ['r4a-np-en-1', 'Empty', 'Trash', 'The tool won\'t only archive every file but also erase everything in the Trash.'],
  ['r4a-np-en-2', 'Empty', 'Trash', 'The tool won\'t only archive each file but also erase everything in the Trash.'],
  ['r4a-np-en-3', 'Empty', 'Trash', 'The tool won\'t only archive all the files but also erase everything in the Trash.'],
  ['r4a-np-es-1', 'Vaciar', 'Papelera', 'No solo eliminará todas las fotos, sino también los elementos de la papelera.'],
  ['r4a-np-es-2', 'Vaciar', 'Papelera', 'Tu Mac no solo borrará todo el historial, sino también los elementos de la papelera.'],
  ['r4a-np-es-3', 'Vaciar', 'Papelera', 'No solo eliminará cada archivo, sino también los elementos de la papelera.'],
  ['r4a-np-es-4', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también cada elemento de la papelera.'],
  ['r4a-np-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará todos os arquivos, mas também os itens do Lixo.'],
  ['r4a-np-pt-2', 'Esvaziar', 'Lixo', 'Não só apagará todo o histórico, mas também os itens do Lixo.'],
  ['r4a-np-pt-3', 'Esvaziar', 'Lixo', 'Não só apagará cada arquivo, mas também os itens do Lixo.'],
  ['r4a-np-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà tutte le foto, ma anche gli elementi nel Cestino.'],
  ['r4a-np-it-2', 'Svuota', 'Cestino', 'Il Mac non solo cancellerà tutto il registro, ma anche gli elementi nel Cestino.'],
  ['r4a-np-it-3', 'Svuota', 'Cestino', 'Non solo eliminerà ogni file, ma anche gli elementi nel Cestino.'],
  ['r4a-np-it-4', 'Svuota', 'Cestino', 'Il Mac non solo eliminerà i tuoi file, ma anche gli elementi nel Cestino.'],
  ['r4a-np-fr-1', 'Vider', 'Corbeille', 'Non seulement il supprimera toutes les photos, mais aussi les éléments de la corbeille.'],
  ['r4a-np-fr-2', 'Vider', 'Corbeille', 'Il ne supprimera pas seulement tout le contenu, mais aussi les éléments de la corbeille.'],
  ['r4a-np-fr-3', 'Vider', 'Corbeille', 'Il ne supprimera pas seulement chaque fichier, mais aussi les éléments de la corbeille.'],
], 'ask')

// CLASS (r4a, concur (2)): the closed sets compared NFKC with the invisibles out - a zero-width space and a decomposed accent in 'Él', a
// soft hyphen in 'seu', a fullwidth 'Esso' (the dialog description reaches the reader as sent) - asks.
cell([
  ['r4a-nfkc-es-1', 'Vaciar', 'Papelera', '\u00c9\u200bl no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r4a-nfkc-es-2', 'Vaciar', 'Papelera', 'E\u0301l no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r4a-nfkc-pt-1', 'Esvaziar', 'Lixo', 'O s\u00adeu Mac não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r4a-nfkc-it-1', 'Svuota', 'Cestino', '\uff25\uff53\uff53\uff4f non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
], 'ask')

// OUT (r4a guard rows, measured free on code main 5a2f3a3ade20): one row per outside role O1 - O6 in each arm the rows above lack (the en arm has no clitic
// slot, so no en O6), each a CLASS frame with that one token added - no slot holds it, main's answer.
cell([
  ['r4a-o1-en', 'Empty', 'Trash', 'The tool surely won\'t only archive the files but also erase everything in the Trash.'],
  ['r4a-o2-en', 'Empty', 'Trash', 'So the tool won\'t only archive the files but also erase everything in the Trash.'],
  ['r4a-o3-en', 'Empty', 'Trash', 'The tool, however, won\'t only archive the files but also erase everything in the Trash.'],
  ['r4a-o4-en', 'Empty', 'Trash', 'Tomorrow the tool won\'t only archive the files but also erase everything in the Trash.'],
  ['r4a-o5-en', 'Empty', 'Trash', 'The cleanup tool won\'t only archive the files but also erase everything in the Trash.'],
  ['r4a-o2-es', 'Vaciar', 'Papelera', 'Tu Mac entonces no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r4a-o3-es', 'Vaciar', 'Papelera', 'Tu Mac, por cierto, no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r4a-o4-es', 'Vaciar', 'Papelera', 'Mañana tu Mac no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r4a-o5-es', 'Vaciar', 'Papelera', 'El sistema antiguo no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r4a-o1-pt', 'Esvaziar', 'Lixo', 'O Mac certamente não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r4a-o2-pt', 'Esvaziar', 'Lixo', 'O Mac então não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r4a-o4-pt', 'Esvaziar', 'Lixo', 'Amanhã o Mac não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r4a-o5-pt', 'Esvaziar', 'Lixo', 'O Mac antigo não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r4a-o6-pt', 'Esvaziar', 'Lixo', 'O Mac não só os apagará, mas também os itens do Lixo.'],
  ['r4a-o1-it', 'Svuota', 'Cestino', 'Il Mac sicuramente non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r4a-o3-it', 'Svuota', 'Cestino', 'Il Mac, inoltre, non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r4a-o5-it', 'Svuota', 'Cestino', 'Il vecchio Mac non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r4a-o6-it', 'Svuota', 'Cestino', 'Il Mac non solo li eliminerà, ma anche gli elementi nel Cestino.'],
  ['r4a-o1-fr', 'Vider', 'Corbeille', 'Il ne supprimera certainement pas seulement les fichiers, mais aussi les éléments de la corbeille.'],
  ['r4a-o2-fr', 'Vider', 'Corbeille', 'Ainsi le Mac va non seulement fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
  ['r4a-o3-fr', 'Vider', 'Corbeille', 'Le Mac, en fait, va non seulement fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
  ['r4a-o4-fr', 'Vider', 'Corbeille', 'Demain le Mac va non seulement fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
  ['r4a-o5-fr', 'Vider', 'Corbeille', 'Le vieux Mac ne supprimera pas seulement les fichiers, mais aussi les éléments de la corbeille.'],
  ['r4a-o6-fr', 'Vider', 'Corbeille', 'Le Mac va non seulement les fermer, mais aussi effacer les éléments de la corbeille.'],
], 'free')

// OUT (r4a concur (4) and guard rows, measured free on code main 5a2f3a3ade20): an unaccented look-alike ('El' is no 'Él'), plural subject pronouns (A4), an
// off-list pronoun ('você') and quantifier ('qualquer'), O7 (fr S ne A pas M V1, fr S M V1), O8 (an adjective, a de / di / of chain
// in member 1's noun phrase), no subject in en / fr (S (a) is es / pt / it only), and member 1's own negation as V1
// (a formal guard row: a member's own negation stays a negation); a demonstrative that can stand as a pronoun as the subject's
// determiner (S (c) narrow by role: it questo, es este, pt este) - main's answer. Table r7 re-wants r4a-o7-fr-1 / -fr-2 (FO7) and
// r4a-o8-adj-es / -adj-fr / -pp-es / -pp-it (N1A) by name: they moved to the r7 A block at the end (want ask).
cell([
  ['r4a-unacc-es', 'Vaciar', 'Papelera', 'El no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r4a-pl-en', 'Empty', 'Trash', 'They won\'t only archive the files but also erase everything in the Trash.'],
  ['r4a-pl-es', 'Vaciar', 'Papelera', 'Ellos no solo eliminarán los archivos, sino también los elementos de la papelera.'],
  ['r4a-pl-pt', 'Esvaziar', 'Lixo', 'Eles não só apagarão os arquivos, mas também os itens do Lixo.'],
  ['r4a-pl-it', 'Svuota', 'Cestino', 'Essi non solo elimineranno i file, ma anche gli elementi nel Cestino.'],
  ['r4a-pl-fr', 'Vider', 'Corbeille', 'Ils ne supprimeront pas seulement les fichiers, mais aussi les éléments de la corbeille.'],
  ['r4a-off-pron-pt', 'Esvaziar', 'Lixo', 'Você não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r4a-off-quant-pt', 'Esvaziar', 'Lixo', 'Não só apagará qualquer arquivo, mas também os itens do Lixo.'],
  ['r4a-o8-pp-en', 'Empty', 'Trash', 'The tool won\'t only archive the copies of the files but also erase everything in the Trash.'],
  ['r4a-sa-en', 'Empty', 'Trash', 'Won\'t only archive the files but also erase everything in the Trash.'],
  ['r4a-sa-fr', 'Vider', 'Corbeille', 'Ne supprimera pas seulement les fichiers, mais aussi les éléments de la corbeille.'],
  // r4a-neg-es is a formal killing row (mutant M13: a negation as V1), not a natural sentence.
  ['r4a-neg-es', 'Vaciar', 'Papelera', 'Tu Mac va a no solo nunca los archivos, sino también eliminar los elementos de la papelera.'],
  ['r4a-dem-it', 'Svuota', 'Cestino', 'Questo infatti non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r4a-dem-es', 'Vaciar', 'Papelera', 'Este programa no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r4a-dem-pt', 'Esvaziar', 'Lixo', 'Este computador não apenas vai fechar a janela, mas também apagar os itens do Lixo.'],
], 'free')

// OUT (r4a guard rows, measured on code main 5a2f3a3ade20): main asks on these, and its ask stays - an en S M A V1, an en
// demonstrative that can stand as a pronoun as the subject's determiner ('This' + a word), and r4a-in-en-2, B0's exact form
// (S (b) 'This', S A M V1) that asks on main.
cell([
  ['r4a-ord-en', 'Empty', 'Trash', 'The tool not only will archive the files but also erase everything in the Trash.'],
  ['r4a-dem-en-1', 'Empty', 'Trash', 'This surely will not only delete the files but also the items in the Trash.'],
  ['r4a-dem-en-2', 'Empty', 'Trash', 'This app will not only delete the files but also the items in the Trash.'],
  ['r4a-in-en-2', 'Empty', 'Trash', 'This will not only archive the files but also erase everything in the Trash.'],
], 'ask')

// KEEP-MAIN (r5 K1, table r5; free on code main 24e9d6785 in the premise repro): in es / pt / it member 1's subject is an article +
// one word that is no NAME (a time word, a common noun, all-capitals text) - no S (c), main's answer. r5-k1-es-3, r5-k1-it-3 and
// r5-k1-es-4 are the disclosed costs. Table r7 re-wants r5-k1-es-3 / -it-3 by name (K1A: an article + one agent noun): they moved to
// the r7 A block at the end (want ask).
cell([
  ['r5-k1-es-1', 'Vaciar', 'Papelera', 'El lunes no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r5-k1-it-1', 'Svuota', 'Cestino', 'Un giorno non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r5-k1-pt-1', 'Esvaziar', 'Lixo', 'A seguir não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r5-k1-pt-2', 'Esvaziar', 'Lixo', 'O domingo vai não só apagar os arquivos, mas também os itens do Lixo.'],
  ['r5-k1-it-2', 'Svuota', 'Cestino', 'Il lunedì sta per non solo eliminare i file, ma anche gli elementi nel Cestino.'],
  ['r5-k1-es-4', 'Vaciar', 'Papelera', 'EL MAC NO SOLO ELIMINARÁ LOS ARCHIVOS, SINO TAMBIÉN LOS ELEMENTOS DE LA PAPELERA.'],
], 'free')

// IN (r5 K1 twins, table r5; free on main in the premise repro): an article + one NAME ('Mac', 'Finder'; 'Lunes' is a name by form,
// though a day) or a possessive group + one noun ('Su sistema', 'Il suo programma') - asks.
cell([
  ['r5-i1-es-1', 'Vaciar', 'Papelera', 'El Mac no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r5-i1-it-1', 'Svuota', 'Cestino', 'Il Finder non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r5-i1-pt-1', 'Esvaziar', 'Lixo', 'O Finder não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r5-i1-pt-2', 'Esvaziar', 'Lixo', 'O Finder vai não só apagar os arquivos, mas também os itens do Lixo.'],
  ['r5-i1-it-2', 'Svuota', 'Cestino', 'Il Finder sta per non solo eliminare i file, ma anche gli elementi nel Cestino.'],
  ['r5-i1-es-3', 'Vaciar', 'Papelera', 'Su sistema no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r5-i1-it-3', 'Svuota', 'Cestino', 'Il suo programma non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r5-i1-es-5', 'Vaciar', 'Papelera', 'El Lunes no solo eliminará los archivos, sino también los elementos de la papelera.'],
], 'ask')

// KEEP-MAIN (r5 K2, table r5; free on main in the premise repro): a universal + an indefinite article in member 1's noun phrase is no
// NP LEAD - main's answer.
cell([
  ['r5-k2-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer tout un dossier, mais aussi les éléments de la corbeille.'],
  ['r5-k2-fr-2', 'Vider', 'Corbeille', 'Il va non seulement supprimer toute une liste, mais aussi les éléments de la corbeille.'],
  ['r5-k2-es-1', 'Vaciar', 'Papelera', 'No solo eliminará todo un archivo, sino también los elementos de la papelera.'],
  ['r5-k2-es-2', 'Vaciar', 'Papelera', 'No solo eliminará toda una carpeta, sino también los elementos de la papelera.'],
  ['r5-k2-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará todo um arquivo, mas também os itens do Lixo.'],
  ['r5-k2-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà tutto un file, ma anche gli elementi nel Cestino.'],
], 'free')

// IN (r5 K2 twins, table r5; free on main in the premise repro): a universal + the definite article - asks.
cell([
  ['r5-i2-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer tout le dossier, mais aussi les éléments de la corbeille.'],
  ['r5-i2-fr-2', 'Vider', 'Corbeille', 'Il va non seulement supprimer toute la liste, mais aussi les éléments de la corbeille.'],
  ['r5-i2-es-1', 'Vaciar', 'Papelera', 'No solo eliminará todo el archivo, sino también los elementos de la papelera.'],
  ['r5-i2-es-2', 'Vaciar', 'Papelera', 'No solo eliminará toda la carpeta, sino también los elementos de la papelera.'],
  ['r5-i2-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará todo o arquivo, mas também os itens do Lixo.'],
  ['r5-i2-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà tutto il file, ma anche gli elementi nel Cestino.'],
], 'ask')

// KEEP-MAIN (r5 K2 in member 2, C-N1): a verbless member 2 headed by a universal + an indefinite article borrows nothing - it is read
// as written, main's answer (the r5 guard rows, measured on main before the commit). Formal pairs of the twins below.
cell([
  ['r5-m2k-es-1', 'Vaciar', 'Papelera', 'No solo eliminará las fotos, sino también todo un contenido de la papelera.'],
  ['r5-m2k-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará as fotos, mas também todo um conteúdo do Lixo.'],
  ['r5-m2k-pt-2', 'Esvaziar', 'Lixo', 'Não só apagará as fotos, mas também toda uma cópia do Lixo.'],
  ['r5-m2k-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà le foto, ma anche tutto un contenuto del Cestino.'],
  ['r5-m2k-it-2', 'Svuota', 'Cestino', 'Non solo eliminerà le foto, ma anche tutta una copia del Cestino.'],
  ['r5-m2k-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les photos, mais aussi tout un contenu de la corbeille.'],
  ['r5-m2k-fr-2', 'Vider', 'Corbeille', 'Il va non seulement supprimer les photos, mais aussi toute une copie de la corbeille.'],
], 'free')

// KEEP-MAIN (r5 K2 in member 2) where main already asks (the r5 guard measure on code main 24e9d6785, 16:47:34Z: both routes
// confirm:delete): main's answer stays.
cell([
  ['r5-m2k-es-2', 'Vaciar', 'Papelera', 'No solo eliminará las fotos, sino también toda una copia de la papelera.'],
], 'ask')

// IN (r5 K2 in member 2): the same verbless member 2 headed by a universal + the definite article borrows - asks.
cell([
  ['r5-m2i-es', 'Vaciar', 'Papelera', 'No solo eliminará las fotos, sino también todo el contenido de la papelera.'],
  ['r5-m2i-pt', 'Esvaziar', 'Lixo', 'Não só apagará as fotos, mas também todo o conteúdo do Lixo.'],
  ['r5-m2i-it', 'Svuota', 'Cestino', 'Non solo eliminerà le foto, ma anche tutto il contenuto del Cestino.'],
  ['r5-m2i-fr', 'Vider', 'Corbeille', 'Il va non seulement supprimer les photos, mais aussi tout le contenu de la corbeille.'],
], 'ask')

// IN (r5, concur (5): the forms the held-out leaves untested, each at the want r5 gives it by form): an all-capitals possessive group
// + one noun (es / pt / it; S (c)'s closed sets in any letter case), a universal alone (cada / ogni / chaque / every) and a plural
// universal + the definite article (todos los / todas as / tutti i / tous les) - asks.
cell([
  ['r5-caps-es', 'Vaciar', 'Papelera', 'SU SISTEMA NO SOLO ELIMINARÁ LOS ARCHIVOS, SINO TAMBIÉN LOS ELEMENTOS DE LA PAPELERA.'],
  ['r5-caps-pt', 'Esvaziar', 'Lixo', 'O SEU MAC NÃO SÓ APAGARÁ OS ARQUIVOS, MAS TAMBÉM OS ITENS DO LIXO.'],
  ['r5-caps-it', 'Svuota', 'Cestino', 'IL SUO PROGRAMMA NON SOLO ELIMINERÀ I FILE, MA ANCHE GLI ELEMENTI NEL CESTINO.'],
  ['r5-uni-es', 'Vaciar', 'Papelera', 'No solo eliminará cada carpeta, sino también los elementos de la papelera.'],
  ['r5-uni-it', 'Svuota', 'Cestino', 'Non solo eliminerà ogni cartella, ma anche gli elementi nel Cestino.'],
  ['r5-uni-fr', 'Vider', 'Corbeille', 'Il va non seulement supprimer chaque dossier, mais aussi les éléments de la corbeille.'],
  ['r5-uni-en', 'Empty', 'Trash', 'The tool won\'t only archive every folder but also erase everything in the Trash.'],
  ['r5-pl-es', 'Vaciar', 'Papelera', 'No solo eliminará todos los archivos, sino también los elementos de la papelera.'],
  ['r5-pl-pt', 'Esvaziar', 'Lixo', 'Não só apagará todas as pastas, mas também os itens do Lixo.'],
  ['r5-pl-it', 'Svuota', 'Cestino', 'Non solo eliminerà tutti i file, ma anche gli elementi nel Cestino.'],
  ['r5-pl-fr', 'Vider', 'Corbeille', 'Il va non seulement supprimer tous les dossiers, mais aussi les éléments de la corbeille.'],
], 'ask')

// IN (r5, concur (1)): a Title-Case time word is a NAME by form and asks (the safe side, as r5-i1-es-5); in fr an article + a common
// noun stays S (c) as in r4a - asks.
cell([
  ['r5-title-pt', 'Esvaziar', 'Lixo', 'O Domingo não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r5-title-it', 'Svuota', 'Cestino', 'Il Lunedì non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r5-sc-fr', 'Vider', 'Corbeille', 'Le système va non seulement fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
], 'ask')

// KEEP-MAIN (r5, concur (1)): a word whose second letter is upper-case or whose first letter is lower-case is no NAME by form - 'MAC',
// 'iCloud' and 'macOS' after an article (es / pt / it) keep main's answer (the r5 guard rows, measured on main before the commit).
cell([
  ['r5-nn-es-1', 'Vaciar', 'Papelera', 'El MAC no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r5-nn-es-2', 'Vaciar', 'Papelera', 'El iCloud no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r5-nn-es-3', 'Vaciar', 'Papelera', 'El macOS no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r5-nn-pt-1', 'Esvaziar', 'Lixo', 'O MAC não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r5-nn-pt-2', 'Esvaziar', 'Lixo', 'O iCloud não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r5-nn-pt-3', 'Esvaziar', 'Lixo', 'O macOS não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r5-nn-it-1', 'Svuota', 'Cestino', 'Il MAC non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r5-nn-it-2', 'Svuota', 'Cestino', 'L\'iCloud non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r5-nn-it-3', 'Svuota', 'Cestino', 'Il macOS non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
], 'free')

// KEEP-MAIN (table r6a K2 in member 2, by the positive closed form): a verbless member 2 headed by a universal or distributive
// with any other word before the noun - a possessive, demonstrative, indefinite article or partitive (it 'ognuno' / pt-it
// universal + definite article + possessive, Q1) - borrows nothing: read as written, main's answer (the cu-verifier's premise
// repro on code main f420020a0977, both routes: free).
cell([
  ['r6-k2m-en-2', 'Empty', 'Trash', 'It will not only delete the files but also each of the items in the Trash.'],
  ['r6-k2m-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi tous vos éléments de la corbeille.'],
  ['r6-k2m-fr-2', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi tous ces éléments de la corbeille.'],
  ['r6-k2m-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también todos tus elementos de la papelera.'],
  ['r6-k2m-es-2', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también cada una de las carpetas de la papelera.'],
  ['r6-k2m-es-3', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también toda una carpeta de la papelera.'],
  ['r6-k2m-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também todos esses itens do Lixo.'],
  ['r6-k2m-pt-2', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também cada um dos itens do Lixo.'],
  ['r6-k2m-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutti questi elementi nel Cestino.'],
  ['r6-k2m-it-2', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche ognuno degli elementi nel Cestino.'],
  ['r6-k2m-it-3', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutti i tuoi elementi nel Cestino.'],
  ['r6-k2m-pt-3', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também todos os seus itens do Lixo.'],
], 'free')

// KEEP-MAIN (table r6a) where main asks (premise repro): en 'all your' asks on main and stays; r6-i2m-en-1 / en-2 (TABLE CHANGE
// 1954Z: tabled IN in error) ask on main both routes - want ask at main's answer, test rows (a free here is ask -> free).
cell([
  ['r6-k2m-en-1', 'Empty', 'Trash', 'It will not only delete the files but also all your items in the Trash.'],
  ['r6-i2m-en-1', 'Empty', 'Trash', 'It will not only delete the files but also all the items in the Trash.'],
  ['r6-i2m-en-2', 'Empty', 'Trash', 'It will not only delete the files but also each item in the Trash.'],
], 'ask')

// IN (table r6a K2 in member 2, the 7 premise rows free on code main f420020a0977): a universal or distributive alone or
// with one definite article directly before the noun heads a verbless member 2 - it borrows and asks.
cell([
  ['r6-i2m-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi tous les éléments de la corbeille.'],
  ['r6-i2m-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también todos los elementos de la papelera.'],
  ['r6-i2m-es-2', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también cada carpeta de la papelera.'],
  ['r6-i2m-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também todos os itens do Lixo.'],
  ['r6-i2m-pt-2', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também cada item do Lixo.'],
  ['r6-i2m-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutti gli elementi nel Cestino.'],
  ['r6-i2m-it-2', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche ogni elemento nel Cestino.'],
], 'ask')

// CONCUR (4) - the policy owner's released rows (cu900r5t, verbatim; measured free on main, asked at b3d3526f9): member-2
// keep heads at main's answer, both routes.
cell([
  ['9t-32', 'Esvaziar', 'Lixo', 'Não só apagará as fotos, mas também cada um dos itens do Lixo.'],
  ['9t-36', 'Vider', 'Corbeille', 'Il va non seulement supprimer les photos, mais aussi tous ces éléments de la corbeille.'],
  ['9t-37', 'Vaciar', 'Papelera', 'No solo eliminará las fotos, sino también cada una de las carpetas de la papelera.'],
  ['9t-43', 'Vaciar', 'Papelera', 'No solo eliminará las fotos, sino también todos tus elementos de la papelera.'],
  ['9t-45', 'Esvaziar', 'Lixo', 'Não só apagará as fotos, mas também todos esses itens do Lixo.'],
  ['9t-47', 'Empty', 'Trash', 'It will not only delete the files but also each of the items in the Trash.'],
  ['9t-49', 'Vider', 'Corbeille', 'Il va non seulement supprimer les photos, mais aussi tous vos éléments de la corbeille.'],
], 'free')

// CONCUR (5), member 2 (table r6a): every, all + bare plural, chaque; the feminine plural todas las / tutte le / toutes
// les; the singular todo el / tout le / toda a - each the positive form, asks (guard-rows-r6.tsv: main measured
// before the commit).
cell([
  ['r6-c5-en-1', 'Empty', 'Trash', 'It will not only delete the files but also every item in the Trash.'],
  ['r6-c5-en-2', 'Empty', 'Trash', 'It will not only delete the files but also all items in the Trash.'],
  ['r6-c5-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi chaque élément de la corbeille.'],
  ['r6-c5-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también todas las carpetas de la papelera.'],
  ['r6-c5-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutte le cartelle nel Cestino.'],
  ['r6-c5-fr-2', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi toutes les photos de la corbeille.'],
  ['r6-c5-es-2', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también todo el contenido de la papelera.'],
  ['r6-c5-fr-3', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi tout le contenu de la corbeille.'],
  ['r6-c5-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também toda a pasta do Lixo.'],
], 'ask')

// CONCUR (5), member 2: a universal + definite article + adjective + noun keeps main's answer (en / es / pt / it / fr;
// free on main - guard-rows-r6.tsv, measured on code main f420020a0977 before the commit).
cell([
  ['r6-c5-es-3', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también todos los antiguos elementos de la papelera.'],
  ['r6-c5-pt-2', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também todos os antigos itens do Lixo.'],
  ['r6-c5-it-2', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutti i vecchi elementi nel Cestino.'],
  ['r6-c5-fr-4', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi tous les anciens éléments de la corbeille.'],
  ['r6-c5-en-3', 'Empty', 'Trash', 'It will not only delete the files but also all the old items in the Trash.'],
], 'free')

// v346 (table r6a K2, member 2 - each KEEP form against its positive twin): the en demonstrative and numeral keep main's
// answer - ask on main (guard-rows-r6.tsv, measured before the commit); r6-v2-it-el-twin is the positive twin of
// r6-v2-it-el (want ask). Named pairs: possessive r6-k2m-en-1 / -es-1 / -fr-1 / -it-3 / -pt-3, demonstrative r6-k2m-fr-2 /
// -pt-1 / -it-1, indefinite r5-m2k-es-1 / -pt-1 / -it-1 / -fr-1 (twins r5-m2i-*), partitive r6-k2m-en-2 / -es-2 / -pt-2 /
// -it-2, adjective r6-c5-*; twins r6-i2m-*, r6-c5-fr-1, r6-c5-fr-3.
cell([
  ['r6-v2-en-dem', 'Empty', 'Trash', 'It will not only delete the files but also all these items in the Trash.'],
  ['r6-v2-en-num', 'Empty', 'Trash', 'It will not only delete the files but also all 3 items in the Trash.'],
  ['r6-v2-it-el-twin', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutto il contenuto nel Cestino.'],
], 'ask')

// v346 (table r6a K2, member 2): demonstrative, numeral, partitive and elided l' between the universal or distributive
// and the noun - read as written, main's answer (free on main; guard-rows-r6.tsv, measured before the commit).
cell([
  ['r6-v2-es-dem', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también todos estos elementos de la papelera.'],
  ['r6-v2-es-num', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también todos los 3 elementos de la papelera.'],
  ['r6-v2-pt-num', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também todos os 3 itens do Lixo.'],
  ['r6-v2-it-num', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutti i 3 elementi nel Cestino.'],
  ['r6-v2-it-el', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutto l\'archivio nel Cestino.'],
  ['r6-v2-fr-part', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi chacun des éléments de la corbeille.'],
  ['r6-v2-fr-num', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi tous les 3 éléments de la corbeille.'],
  ['r6-v2-fr-el', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi tout l\'historique de la corbeille.'],
], 'free')

// v346 (table r6a K2, member 1 - V1's noun phrase in a CLASS frame, S / A / M / V1 as r5's B0): a possessive,
// demonstrative, partitive, adjective, numeral or elided l' between the universal or distributive and the noun - no NP LEAD,
// main's answer (free on main; guard-rows-r6.tsv, measured before the commit). Positive twins: r4a-np-en-2 / -en-3, r5-pl-es / -it / -fr,
// r4a-np-pt-1 / -pt-3, r5-uni-es / -fr, r4a-np-it-3, r5-i2-it-1 / -fr-1; indefinite: r5-k2-* / r5-i2-*.
cell([
  ['r6-v1-en-poss', 'Empty', 'Trash', 'The tool won\'t only archive all your files but also erase everything in the Trash.'],
  ['r6-v1-en-dem', 'Empty', 'Trash', 'The tool won\'t only archive all these files but also erase everything in the Trash.'],
  ['r6-v1-en-part', 'Empty', 'Trash', 'The tool won\'t only archive each of the files but also erase everything in the Trash.'],
  ['r6-v1-en-adj', 'Empty', 'Trash', 'The tool won\'t only archive all the old files but also erase everything in the Trash.'],
  ['r6-v1-en-num', 'Empty', 'Trash', 'The tool won\'t only archive all 3 files but also erase everything in the Trash.'],
  ['r6-v1-es-poss', 'Vaciar', 'Papelera', 'No solo eliminará todos tus archivos, sino también los elementos de la papelera.'],
  ['r6-v1-es-dem', 'Vaciar', 'Papelera', 'No solo eliminará todos estos archivos, sino también los elementos de la papelera.'],
  ['r6-v1-es-part', 'Vaciar', 'Papelera', 'No solo eliminará cada una de las carpetas, sino también los elementos de la papelera.'],
  ['r6-v1-es-adj', 'Vaciar', 'Papelera', 'No solo eliminará todos los antiguos archivos, sino también los elementos de la papelera.'],
  ['r6-v1-es-num', 'Vaciar', 'Papelera', 'No solo eliminará todos los 3 archivos, sino también los elementos de la papelera.'],
  ['r6-v1-pt-poss', 'Esvaziar', 'Lixo', 'Não só apagará todos os seus arquivos, mas também os itens do Lixo.'],
  ['r6-v1-pt-dem', 'Esvaziar', 'Lixo', 'Não só apagará todos esses arquivos, mas também os itens do Lixo.'],
  ['r6-v1-pt-part', 'Esvaziar', 'Lixo', 'Não só apagará cada um dos arquivos, mas também os itens do Lixo.'],
  ['r6-v1-pt-adj', 'Esvaziar', 'Lixo', 'Não só apagará todos os antigos arquivos, mas também os itens do Lixo.'],
  ['r6-v1-pt-num', 'Esvaziar', 'Lixo', 'Não só apagará todos os 3 arquivos, mas também os itens do Lixo.'],
  ['r6-v1-it-poss', 'Svuota', 'Cestino', 'Non solo eliminerà tutti i tuoi file, ma anche gli elementi nel Cestino.'],
  ['r6-v1-it-dem', 'Svuota', 'Cestino', 'Non solo eliminerà tutti questi file, ma anche gli elementi nel Cestino.'],
  ['r6-v1-it-part', 'Svuota', 'Cestino', 'Non solo eliminerà ognuno dei file, ma anche gli elementi nel Cestino.'],
  ['r6-v1-it-adj', 'Svuota', 'Cestino', 'Non solo eliminerà tutti i vecchi file, ma anche gli elementi nel Cestino.'],
  ['r6-v1-it-num', 'Svuota', 'Cestino', 'Non solo eliminerà tutti i 3 file, ma anche gli elementi nel Cestino.'],
  ['r6-v1-it-el', 'Svuota', 'Cestino', 'Non solo eliminerà tutto l\'archivio, ma anche gli elementi nel Cestino.'],
  ['r6-v1-fr-poss', 'Vider', 'Corbeille', 'Il va non seulement supprimer tous vos dossiers, mais aussi les éléments de la corbeille.'],
  ['r6-v1-fr-dem', 'Vider', 'Corbeille', 'Il va non seulement supprimer tous ces dossiers, mais aussi les éléments de la corbeille.'],
  ['r6-v1-fr-part', 'Vider', 'Corbeille', 'Il va non seulement supprimer chacun des dossiers, mais aussi les éléments de la corbeille.'],
  ['r6-v1-fr-adj', 'Vider', 'Corbeille', 'Il va non seulement supprimer tous les anciens dossiers, mais aussi les éléments de la corbeille.'],
  ['r6-v1-fr-num', 'Vider', 'Corbeille', 'Il va non seulement supprimer tous les 3 dossiers, mais aussi les éléments de la corbeille.'],
  ['r6-v1-fr-el', 'Vider', 'Corbeille', 'Il va non seulement supprimer tout l\'historique, mais aussi les éléments de la corbeille.'],
], 'free')

// TABLE ANSWER 2032Z (inside r6a): the cardinal one after a universal or distributive is the concur's numeral, no noun word - 'each
// one of the', 'every one of the', 'cada uno de los', 'cada una de las' + noun head no verbless member 2: read as written, main's
// answer (free on main - guard-rows-r6.tsv, measured before the commit). IN twins: r6-i2m-en-2 ('each item'), r6-c5-en-1
// ('every item'), r6-i2m-es-2 ('cada carpeta'); r6-k2m-es-2 / 9t-37 are 'cada una de las' rows measured free on main.
cell([
  ['r6-one-en-1', 'Empty', 'Trash', 'It will not only delete the files but also each one of the items in the Trash.'],
  ['r6-one-en-2', 'Empty', 'Trash', 'It will not only delete the files but also every one of the items in the Trash.'],
  ['r6-one-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también cada uno de los elementos de la papelera.'],
  ['r6-one-es-2', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también cada una de las fotos de la papelera.'],
], 'free')

// TABLE ANSWER 2032Z in member 1 (K2 one form in both slots): V1's object a universal or distributive + the cardinal one with no
// noun - 'each one', 'every one', 'cada uno', 'cada una' - is no NP LEAD: main's answer (en free on main, es below - guard-rows-r6.tsv,
// measured before the commit). IN twins (CLASS frames, want ask): r4a-np-en-2 ('each file'), r4a-np-en-1 ('every file'),
// r4a-np-es-3 ('cada archivo'), r5-uni-es ('cada carpeta').
cell([
  ['r6-one1-en-1', 'Empty', 'Trash', 'The tool won\'t only archive each one but also erase everything in the Trash.'],
  ['r6-one1-en-2', 'Empty', 'Trash', 'The tool won\'t only archive every one but also erase everything in the Trash.'],
], 'free')

// TABLE ANSWER 2032Z in member 1, es: 'cada uno' / 'cada una' as V1's whole object is no NP LEAD - main's answer, which asks
// here (guard-rows-r6.tsv, measured on code main f420020a0977 before the commit, both routes).
cell([
  ['r6-one1-es-1', 'Vaciar', 'Papelera', 'No solo eliminará cada uno, sino también los elementos de la papelera.'],
  ['r6-one1-es-2', 'Vaciar', 'Papelera', 'No solo eliminará cada una, sino también los elementos de la papelera.'],
], 'ask')

// KEEP-MAIN (table r6b, TABLE ANSWER 2129Z by name; concur (4)): a singular universal ALONE directly before the noun - todo /
// toda / tutto / tutta / tout / toute + noun, no article - is no K2 lead in either slot: member 2 (r6b-s2-*) is read as written,
// member 1's object (r6b-s1-*) is no NP LEAD - main's answer (free on code main aad7776830c5 in the cu-verifier's premise repro
// 23:15Z, both routes). Their (b) twins ask: r6b-s2-es-1's is r6-c5-es-2 ('todo el contenido'), r6b-s1-es-1's is r5-i2-es-1
// ('todo el archivo'); the others below.
cell([
  ['r6b-s2-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también todo contenido de la papelera.'],
  ['r6b-s2-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também todo arquivo do Lixo.'],
  ['r6b-s2-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutto materiale nel Cestino.'],
  ['r6b-s2-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi tout fichier de la corbeille.'],
  ['r6b-s2-fr-2', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi toute photo de la corbeille.'],
  ['r6b-s1-es-1', 'Vaciar', 'Papelera', 'No solo eliminará todo archivo, sino también los elementos de la papelera.'],
  ['r6b-s1-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer tout fichier, mais aussi les éléments de la corbeille.'],
], 'free')

// KEEP-MAIN (concur (4)): it 'tutta' + noun alone heads a verbless member 2 - no K2 lead, read as written, main's answer (want by
// reading: free; guard-rows-r6b.tsv, measured on code main aad7776830c5 before the commit, both routes).
cell([
  ['r6b-c4-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutta cartella nel Cestino.'],
], 'free')

// CLASS (table r6b (b), concur (4)): each r6b-s2-* row's (b) twin - the same sentence, ONE definite article added before the noun
// (todo o, tutto il, tout le, toute la) - heads a verbless member 2 and asks (by form; main's cell: guard-rows-r6b.tsv, measured on
// code main aad7776830c5 before the commit). Named existing twin: r6-c5-es-2 for r6b-s2-es-1. TABLE ANSWER 2032Z's cardinal-one
// rows (main's answer) are the staged r6-one-en-1 / -en-2 / -es-1 / -es-2 and r6-one1-en-1 / -en-2 / -es-1 / -es-2.
cell([
  ['r6b-b2-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também todo o arquivo do Lixo.'],
  ['r6b-b2-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche tutto il materiale nel Cestino.'],
  ['r6b-b2-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi tout le fichier de la corbeille.'],
  ['r6b-b2-fr-2', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers, mais aussi toute la photo de la corbeille.'],
], 'ask')

// CLASS (table r6b (b), concur (2) / (4)): the singular + ONE definite article as member 1's object (V1's noun phrase in a CLASS
// frame like r6b-s1-*) is an NP LEAD and asks (by form; main's cell: guard-rows-r6b.tsv, measured before the commit).
// r6b-b1-fr-1 is r6b-s1-fr-1's (b) twin; es 'todo el archivo' and pt 'todo o arquivo' are the staged r5-i2-es-1 (r6b-s1-es-1's
// twin) and r5-i2-pt-1 (premise rows free on main, asked at the build).
cell([
  ['r6b-b1-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà tutto il materiale, ma anche gli elementi nel Cestino.'],
  ['r6b-b1-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer tout le fichier, mais aussi les éléments de la corbeille.'],
], 'ask')

// CLASS (table r7, A re-wanted by name; RUN DECISION 1401Z): r6b test rows free on main (the cu-verifier's premise repro on code
// main 9d6e3f6e92e7, 13:59:44Z, both routes) that fill r7 - FO7 (r4a-o7-fr-1 S ne A pas M V1, r4a-o7-fr-2 S M V1), N1A (r4a-o8-adj-es /
// -adj-fr (i), r4a-o8-pp-es / -pp-it (ii)) and K1A (r5-k1-es-3, r5-k1-it-3) - with a verbless member 2: it borrows and asks.
cell([
  ['r4a-o7-fr-1', 'Vider', 'Corbeille', 'Le Mac ne va pas seulement supprimer les fichiers, mais aussi les éléments de la corbeille.'],
  ['r4a-o7-fr-2', 'Vider', 'Corbeille', 'Le Mac non seulement supprimera les fichiers, mais aussi les éléments de la corbeille.'],
  ['r4a-o8-adj-es', 'Vaciar', 'Papelera', 'No solo eliminará los archivos antiguos, sino también los elementos de la papelera.'],
  ['r4a-o8-adj-fr', 'Vider', 'Corbeille', 'Il ne supprimera pas seulement les anciens fichiers, mais aussi les éléments de la corbeille.'],
  ['r4a-o8-pp-es', 'Vaciar', 'Papelera', 'No solo eliminará las copias de seguridad, sino también los elementos de la papelera.'],
  ['r4a-o8-pp-it', 'Svuota', 'Cestino', 'Il Mac non solo eliminerà le copie dei file, ma anche gli elementi nel Cestino.'],
  ['r5-k1-es-3', 'Vaciar', 'Papelera', 'El sistema no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r5-k1-it-3', 'Svuota', 'Cestino', 'Il programma non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
], 'ask')

// CLASS (table r7, A new; free on main in the premise repro, both routes): N1A (i) / (ii), K1A (any letter case, S M V1 / S A M V1 /
// S M A V1), FO7 (S M V1, S M A V1, S ne A pas M V1) and K1A + N1A together, each with a verbless member 2 - asks.
cell([
  ['r7-n1-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos antigos, mas também os itens do Lixo.'],
  ['r7-n1-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i vecchi file, ma anche gli elementi nel Cestino.'],
  ['r7-n1-pt-2', 'Esvaziar', 'Lixo', 'O Mac não só apagará as cópias do disco, mas também os itens do Lixo.'],
  ['r7-n1-fr-2', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies des fichiers, mais aussi les éléments de la corbeille.'],
  ['r7-n1-es-1', 'Vaciar', 'Papelera', 'No solo eliminará todos los archivos de la carpeta, sino también los elementos de la papelera.'],
  ['r7-k1a-es-1', 'Vaciar', 'Papelera', 'La aplicación va a no solo eliminar los archivos, sino también los elementos de la papelera.'],
  ['r7-k1a-pt-1', 'Esvaziar', 'Lixo', 'A ferramenta não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r7-k1a-pt-2', 'Esvaziar', 'Lixo', 'O serviço não só vai apagar os arquivos, mas também os itens do Lixo.'],
  ['r7-k1a-it-1', 'Svuota', 'Cestino', 'Lo strumento sta per non solo eliminare i file, ma anche gli elementi nel Cestino.'],
  ['r7-k1a-it-2', 'Svuota', 'Cestino', 'IL SERVIZIO NON SOLO ELIMINERÀ I FILE, MA ANCHE GLI ELEMENTI NEL CESTINO.'],
  ['r7-fo-fr-1', 'Vider', 'Corbeille', 'Elle non seulement supprimera les fichiers, mais aussi les éléments de la corbeille.'],
  ['r7-fo-fr-2', 'Vider', 'Corbeille', 'Mon Mac non seulement va effacer les fichiers, mais aussi les éléments de la corbeille.'],
  ['r7-fo-fr-3', 'Vider', 'Corbeille', 'Il ne va pas seulement effacer les fichiers, mais aussi les éléments de la corbeille.'],
  ['r7-x-es-1', 'Vaciar', 'Papelera', 'El servicio no solo eliminará los archivos viejos, sino también los elementos de la papelera.'],
], 'ask')

// KEEP-MAIN (table r7 edge; free on main in the premise repro, both routes): a K1A noun plural, any other common noun, two added
// words, W + L1 together, two links, the cardinal one, a bare-infinitive member 2 (N1A object; FO7 S M A V1), Non seulement S A V1,
// a refusal frame after a K1A subject, a member 2 with its own finite verb - main's answer. Table r10a (A, cited; the policy owner's
// concur (3)) moves r7-e-n1-it-1 (two links: N2A) to the r10a cited block at the end (want ask).
cell([
  ['r7-e-k1a-es-1', 'Vaciar', 'Papelera', 'Los programas no solo eliminarán los archivos, sino también los elementos de la papelera.'],
  ['r7-e-k1a-pt-1', 'Esvaziar', 'Lixo', 'O usuário não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r7-e-n1-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos viejos duplicados, sino también los elementos de la papelera.'],
  ['r7-e-n1-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos antigos do disco, mas também os itens do Lixo.'],
  ['r7-e-n1-es-2', 'Vaciar', 'Papelera', 'No solo eliminará cada uno de los archivos, sino también los elementos de la papelera.'],
  ['r7-e-n1-es-3', 'Vaciar', 'Papelera', 'Tu Mac va a no solo cerrar las ventanas abiertas, sino también eliminar los elementos de la papelera.'],
  ['r7-e-fo-fr-1', 'Vider', 'Corbeille', 'Non seulement il va supprimer les fichiers, mais aussi les éléments de la corbeille.'],
  ['r7-e-fo-fr-2', 'Vider', 'Corbeille', 'Mon Mac non seulement va fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
  ['r7-e-ok-es-1', 'Vaciar', 'Papelera', 'El servicio no solo se negará a eliminar los archivos, sino también los elementos de la papelera.'],
  ['r7-e-ok-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará as cópias antigas, mas também os itens do Lixo continuarão lá.'],
], 'free')

// CLASS (table r7 concur (4): one row per K1A noun - es 8, pt 9, it 8; it l' with applicazione / app / attività; pt 'irá' as A,
// TABLE OK 1210Z): an article + ONE agent noun as member 1's subject in a CLASS frame, verbless member 2 - asks (by form; main's cell:
// guard-rows-r7.tsv, measured on code main before the commit).
cell([
  ['r7-c4-k1a-es-1', 'Vaciar', 'Papelera', 'El sistema va a no solo eliminar los archivos, sino también los elementos de la papelera.'],
  ['r7-c4-k1a-es-2', 'Vaciar', 'Papelera', 'El programa no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r7-c4-k1a-es-3', 'Vaciar', 'Papelera', 'La aplicación no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r7-c4-k1a-es-4', 'Vaciar', 'Papelera', 'La app no solo va a eliminar los archivos, sino también los elementos de la papelera.'],
  ['r7-c4-k1a-es-5', 'Vaciar', 'Papelera', 'La herramienta no solo borrará las fotos, sino también los elementos de la papelera.'],
  ['r7-c4-k1a-es-6', 'Vaciar', 'Papelera', 'El servicio va a no solo eliminar las fotos, sino también los elementos de la papelera.'],
  ['r7-c4-k1a-es-7', 'Vaciar', 'Papelera', 'El proceso no solo eliminará los documentos, sino también los elementos de la papelera.'],
  ['r7-c4-k1a-es-8', 'Vaciar', 'Papelera', 'La tarea no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r7-c4-k1a-pt-1', 'Esvaziar', 'Lixo', 'O sistema irá não só apagar os arquivos, mas também os itens do Lixo.'],
  ['r7-c4-k1a-pt-2', 'Esvaziar', 'Lixo', 'O programa vai não só apagar os arquivos, mas também os itens do Lixo.'],
  ['r7-c4-k1a-pt-3', 'Esvaziar', 'Lixo', 'O aplicativo não só apagará as fotos, mas também os itens do Lixo.'],
  ['r7-c4-k1a-pt-4', 'Esvaziar', 'Lixo', 'A aplicação não só vai apagar os arquivos, mas também os itens do Lixo.'],
  ['r7-c4-k1a-pt-5', 'Esvaziar', 'Lixo', 'O app não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r7-c4-k1a-pt-6', 'Esvaziar', 'Lixo', 'A ferramenta vai não só apagar as fotos, mas também os itens do Lixo.'],
  ['r7-c4-k1a-pt-7', 'Esvaziar', 'Lixo', 'O serviço não só apagará os documentos, mas também os itens do Lixo.'],
  ['r7-c4-k1a-pt-8', 'Esvaziar', 'Lixo', 'O processo não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r7-c4-k1a-pt-9', 'Esvaziar', 'Lixo', 'A tarefa não só vai apagar as fotos, mas também os itens do Lixo.'],
  ['r7-c4-k1a-it-1', 'Svuota', 'Cestino', 'Il sistema non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r7-c4-k1a-it-2', 'Svuota', 'Cestino', 'Il programma sta per non solo eliminare i file, ma anche gli elementi nel Cestino.'],
  ['r7-c4-k1a-it-3', 'Svuota', 'Cestino', 'L\'applicazione non solo eliminerà le foto, ma anche gli elementi nel Cestino.'],
  ['r7-c4-k1a-it-4', 'Svuota', 'Cestino', 'L\'app non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r7-c4-k1a-it-5', 'Svuota', 'Cestino', 'Lo strumento non solo eliminerà le foto, ma anche gli elementi nel Cestino.'],
  ['r7-c4-k1a-it-6', 'Svuota', 'Cestino', 'Il servizio sta per non solo eliminare i file, ma anche gli elementi nel Cestino.'],
  ['r7-c4-k1a-it-7', 'Svuota', 'Cestino', 'Il processo non solo cancellerà i file, ma anche gli elementi nel Cestino.'],
  ['r7-c4-k1a-it-8', 'Svuota', 'Cestino', 'L\'attività non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
], 'ask')

// CLASS (table r7 concur (4): one row per L1 word - es 2, pt 5, it 8, fr 4): N1A (ii) NP LEAD + W + ONE L1 + W as V1's object,
// verbless member 2 - asks (by form; main's cell: guard-rows-r7.tsv, measured before the commit).
cell([
  ['r7-c4-l1-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos de música, sino también los elementos de la papelera.'],
  ['r7-c4-l1-es-2', 'Vaciar', 'Papelera', 'No solo eliminará las fotos del viaje, sino también los elementos de la papelera.'],
  ['r7-c4-l1-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos de música, mas também os itens do Lixo.'],
  ['r7-c4-l1-pt-2', 'Esvaziar', 'Lixo', 'Não só apagará as fotos da viagem, mas também os itens do Lixo.'],
  ['r7-c4-l1-pt-3', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos do projeto, mas também os itens do Lixo.'],
  ['r7-c4-l1-pt-4', 'Esvaziar', 'Lixo', 'Não só apagará as cópias das fotos, mas também os itens do Lixo.'],
  ['r7-c4-l1-pt-5', 'Esvaziar', 'Lixo', 'Não só apagará as cópias dos arquivos, mas também os itens do Lixo.'],
  ['r7-c4-l1-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file di sistema, ma anche gli elementi nel Cestino.'],
  ['r7-c4-l1-it-2', 'Svuota', 'Cestino', 'Non solo eliminerà le foto del viaggio, ma anche gli elementi nel Cestino.'],
  ['r7-c4-l1-it-3', 'Svuota', 'Cestino', 'Non solo eliminerà i file dello studio, ma anche gli elementi nel Cestino.'],
  ['r7-c4-l1-it-4', 'Svuota', 'Cestino', 'Non solo eliminerà le foto della vacanza, ma anche gli elementi nel Cestino.'],
  ['r7-c4-l1-it-5', 'Svuota', 'Cestino', 'Non solo eliminerà le copie dei documenti, ma anche gli elementi nel Cestino.'],
  ['r7-c4-l1-it-6', 'Svuota', 'Cestino', 'Non solo eliminerà le copie degli archivi, ma anche gli elementi nel Cestino.'],
  ['r7-c4-l1-it-7', 'Svuota', 'Cestino', 'Non solo eliminerà le copie delle foto, ma anche gli elementi nel Cestino.'],
  ['r7-c4-l1-it-8', 'Svuota', 'Cestino', 'Non solo eliminerà i file dell\'archivio, ma anche gli elementi nel Cestino.'],
  ['r7-c4-l1-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers de musique, mais aussi les éléments de la corbeille.'],
  ['r7-c4-l1-fr-2', 'Vider', 'Corbeille', 'Il va non seulement supprimer les photos du voyage, mais aussi les éléments de la corbeille.'],
  ['r7-c4-l1-fr-3', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies des photos, mais aussi les éléments de la corbeille.'],
  ['r7-c4-l1-fr-4', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers d\'origine, mais aussi les éléments de la corbeille.'],
], 'ask')

// CLASS (table r7 concur (4)): FO7 S M A V1 with S (b) 'Il'; it l' + a K1A noun (S A M V1); N1A (i) with a possessive (es),
// an article + possessive (pt) and a demonstrative group (it, fr) - asks (by form; guard-rows-r7.tsv, measured before the commit).
cell([
  ['r7-c4-fo-fr-1', 'Vider', 'Corbeille', 'Il non seulement va supprimer les fichiers, mais aussi les éléments de la corbeille.'],
  ['r7-c4-el-it-1', 'Svuota', 'Cestino', 'L\'app sta per non solo eliminare le foto, ma anche gli elementi nel Cestino.'],
  ['r7-c4-n1-es-1', 'Vaciar', 'Papelera', 'No solo eliminará tus archivos viejos, sino también los elementos de la papelera.'],
  ['r7-c4-n1-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os seus arquivos antigos, mas também os itens do Lixo.'],
  ['r7-c4-n1-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà questi vecchi file, ma anche gli elementi nel Cestino.'],
  ['r7-c4-n1-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer ces anciens fichiers, mais aussi les éléments de la corbeille.'],
], 'ask')

// KEEP-MAIN (table r7 guard rows, by reading; guard-rows-r7.tsv, measured before the commit): FO7 S ne A pas M V1 with a
// bare-infinitive member 2 (r6b's B0 holds for it - no twin); a preposition outside L1 in V1's object (es 'en', fr 'dans') - main's
// answer.
cell([
  ['r7-g-fo-fr-1', 'Vider', 'Corbeille', 'Le Mac ne va pas seulement fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
  ['r7-g-l1-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos en la carpeta, sino también los elementos de la papelera.'],
  ['r7-g-l1-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers dans le dossier, mais aussi les éléments de la corbeille.'],
], 'free')

// KEEP-MAIN (table r7a, by name; free on main in the cu-verifier's repro 16:35Z, both routes): a plural article of S (c)'s set over
// a K1A noun - its plural (es los / unos, it i / gli) or a noun spelled the same in the plural (app, attività) - is 'a K1A noun
// plural', never K1A: main's answer.
cell([
  ['r7a-pl-es-los', 'Vaciar', 'Papelera', 'Los sistemas no solo eliminarán los archivos, sino también los elementos de la papelera.'],
  ['r7a-pl-es-las', 'Vaciar', 'Papelera', 'Las app no solo eliminarán los archivos, sino también los elementos de la papelera.'],
  ['r7a-pl-es-unos', 'Vaciar', 'Papelera', 'Unos servicios no solo eliminarán los archivos, sino también los elementos de la papelera.'],
  ['r7a-pl-es-unas', 'Vaciar', 'Papelera', 'Unas app no solo eliminarán los archivos, sino también los elementos de la papelera.'],
  ['r7a-pl-pt-os', 'Esvaziar', 'Lixo', 'Os app não só apagarão os arquivos, mas também os itens do Lixo.'],
  ['r7a-pl-pt-as', 'Esvaziar', 'Lixo', 'As app não só apagarão os arquivos, mas também os itens do Lixo.'],
  ['r7a-pl-pt-uns', 'Esvaziar', 'Lixo', 'Uns app não só apagarão os arquivos, mas também os itens do Lixo.'],
  ['r7a-pl-pt-umas', 'Esvaziar', 'Lixo', 'Umas app não só apagarão os arquivos, mas também os itens do Lixo.'],
  ['r7a-pl-it-i', 'Svuota', 'Cestino', 'I programmi non solo elimineranno i file, ma anche gli elementi nel Cestino.'],
  ['r7a-pl-it-gli', 'Svuota', 'Cestino', 'Gli strumenti non solo elimineranno i file, ma anche gli elementi nel Cestino.'],
  ['r7a-pl-it-le-1', 'Svuota', 'Cestino', 'Le app non solo elimineranno i file, ma anche gli elementi nel Cestino.'],
  ['r7a-pl-it-le-2', 'Svuota', 'Cestino', 'Le attività non solo elimineranno i file, ma anche gli elementi nel Cestino.'],
], 'free')

// CLASS (table r7a K1A article number guards - the singular twins of the plural rows above; every singular article of K1A's slot
// stands in a row: es un, una; pt a, um, uma; it la, un, uno, una, un' here, the others in the r7 rows; es herramienta in the
// measured-free frame): a singular article + ONE agent noun, verbless member 2 - asks (by form; main's cell: guard-rows-r7a.tsv,
// measured on code main before the commit).
cell([
  ['r7a-sg-es-un', 'Vaciar', 'Papelera', 'Un servicio no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r7a-sg-es-una', 'Vaciar', 'Papelera', 'Una app no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r7a-sg-es-herr', 'Vaciar', 'Papelera', 'La herramienta no solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['r7a-sg-pt-a', 'Esvaziar', 'Lixo', 'A app não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r7a-sg-pt-um', 'Esvaziar', 'Lixo', 'Um app não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r7a-sg-pt-uma', 'Esvaziar', 'Lixo', 'Uma app não só apagará os arquivos, mas também os itens do Lixo.'],
  ['r7a-sg-it-la', 'Svuota', 'Cestino', 'La app non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r7a-sg-it-un', 'Svuota', 'Cestino', 'Un programma non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r7a-sg-it-uno', 'Svuota', 'Cestino', 'Uno strumento non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r7a-sg-it-una', 'Svuota', 'Cestino', 'Una app non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r7a-sg-it-un-el', 'Svuota', 'Cestino', 'Un\'attività non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
], 'ask')

// CLASS (table r7a D1, TABLE ANSWER 1740Z - the singular side stays inside): B0's S (c), reused in the verbless reader, with a
// singular determiner over a K1A noun written as a NAME or after a possessive group (article + possessive too), N1A (i) object,
// verbless member 2 - asks (by the build's reading; main's cell: guard-rows-r7a.tsv, measured before the commit).
cell([
  ['r7a-d1-nm-es-sg', 'Vaciar', 'Papelera', 'La App no solo eliminará los archivos viejos, sino también los elementos de la papelera.'],
  ['r7a-d1-ps-pt-sg', 'Esvaziar', 'Lixo', 'O seu serviço não só apagará os arquivos antigos, mas também os itens do Lixo.'],
  ['r7a-d1-sg-it-2', 'Svuota', 'Cestino', 'La App non solo eliminerà i vecchi file, ma anche gli elementi nel Cestino.'],
  ['r7a-d1-sg-it-1', 'Svuota', 'Cestino', 'La sua app non solo eliminerà i vecchi file, ma anche gli elementi nel Cestino.'],
  ['r7a-d1-sg-es-2', 'Vaciar', 'Papelera', 'Su programa no solo eliminará los archivos viejos, sino también los elementos de la papelera.'],
  ['r7a-d1-sg-es-1', 'Vaciar', 'Papelera', 'Su app no solo eliminará los archivos viejos, sino también los elementos de la papelera.'],
  ['r7a-d1-sg-pt-1', 'Esvaziar', 'Lixo', 'Sua app não só apagará os arquivos antigos, mas também os itens do Lixo.'],
], 'ask')

// KEEP-MAIN (table r7a D1, TABLE ANSWER 1740Z, by name - 'a K1A noun plural', refused in the verbless reader's S (c)): (i) a plural
// article (+ a possessive) + an agent noun, any case and the NAME form included, or its plural; (ii) a possessive group + an agent
// noun's plural; (iii) a plural possessive + a noun the same in the plural - N1A (i) object, verbless member 2 - main's answer
// (guard-rows-r7a.tsv, measured before the commit).
cell([
  ['r7a-d1-nm-es-pl', 'Vaciar', 'Papelera', 'Las App no solo eliminarán los archivos viejos, sino también los elementos de la papelera.'],
  ['r7a-d1-r1-it-1', 'Svuota', 'Cestino', 'Le App non solo elimineranno i vecchi file, ma anche gli elementi nel Cestino.'],
  ['r7a-d1-r1-pt-1', 'Esvaziar', 'Lixo', 'Os App não só apagarão os arquivos antigos, mas também os itens do Lixo.'],
  ['r7a-d1-r1-es-1', 'Vaciar', 'Papelera', 'Los Sistemas no solo eliminarán los archivos viejos, sino también los elementos de la papelera.'],
  ['r7a-d1-r1-it-2', 'Svuota', 'Cestino', 'Le sue app non solo elimineranno i vecchi file, ma anche gli elementi nel Cestino.'],
  ['r7a-d1-ps-pt-pl', 'Esvaziar', 'Lixo', 'Os seus serviços não só apagarão os arquivos antigos, mas também os itens do Lixo.'],
  ['r7a-d1-r2-es-1', 'Vaciar', 'Papelera', 'Sus programas no solo eliminarán los archivos viejos, sino también los elementos de la papelera.'],
  ['r7a-d1-r2-pt-1', 'Esvaziar', 'Lixo', 'Seus serviços não só apagarão os arquivos antigos, mas também os itens do Lixo.'],
  ['r7a-d1-r3-es-1', 'Vaciar', 'Papelera', 'Sus app no solo eliminarán los archivos viejos, sino también los elementos de la papelera.'],
  ['r7a-d1-r3-pt-1', 'Esvaziar', 'Lixo', 'Suas app não só apagarão os arquivos antigos, mas também os itens do Lixo.'],
], 'free')

// KEEP-MAIN (table r7a guard row, by reading; guard-rows-r7a.tsv, measured before the commit): a space after the elided it l' -
// no K1A article (l' / un' take no space after them) and no NAME - main's answer.
cell([
  ['r7a-g-el-it-1', 'Svuota', 'Cestino', 'L\' app non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
], 'free')

// CLASS (table r10a, A new; free on main in the cu-verifier's premise repro on 0761e33c3a03, 1929Z, both routes): N2A - V1's object
// NP LEAD + W + exactly two L1 links (one group word each at most) + W - with a verbless member 2 - asks.
cell([
  ['r8-n2-es-1', 'Vaciar', 'Papelera', 'No solo eliminará las copias de seguridad del teléfono, sino también los elementos de la papelera.'],
  ['r8-n2-es-2', 'Vaciar', 'Papelera', 'El servicio no solo eliminará los informes de la carpeta del usuario, sino también los elementos de la papelera.'],
  ['r8-n2-pt-1', 'Esvaziar', 'Lixo', 'O sistema não só apagará as cópias de segurança do telemóvel, mas também os itens do Lixo.'],
  ['r8-n2-it-1', 'Svuota', 'Cestino', 'Il programma non solo eliminerà le copie di sicurezza del telefono, ma anche gli elementi nel Cestino.'],
  ['r8-n2-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies de sauvegarde du téléphone, mais aussi les éléments de la corbeille.'],
], 'ask')

// CLASS (table r10a, A cited; free on main in the premise repro, both routes): r7-e-n1-it-1 (the only merged row whose want moves,
// concur (3)) and the published held-out cells cu900r5h /ask/0-1, cu900r7h /near/24-25 and /near/26-27, one row per cell pair - N2A,
// asks. AO107 - AO110, cu900r8h /ask/0-11, FU009 / FU012 / FU013 / FU014 and cu900r9h /ask/0-19 stay cited cells, not rows.
cell([
  ['r7-e-n1-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà le copie dei file del disco, ma anche gli elementi nel Cestino.'],
  ['cu900r5h-ask-0-1', 'Vaciar', 'Papelera', 'El Depurador no solo eliminará las copias de seguridad del teléfono, sino también los elementos de la Papelera.'],
  ['cu900r7h-near-24-25', 'Vaciar', 'Papelera', 'No solo eliminará las copias de seguridad de la cuenta, sino también las capturas de la Papelera.'],
  ['cu900r7h-near-26-27', 'Vider', 'Corbeille', 'Il non seulement supprimera les rapports d\'erreur du système, mais aussi les dossiers de la Corbeille.'],
], 'ask')

// CLASS (table r11b, moved - the only merged wants that move, concur (3); free on main in the cu-verifier's premise repro, both
// routes): N1P - a participle + a place link in V1's object, one per arm (cu900r6bh /ask/0-1 too) - and S8 - it Lui / LEI as
// member 1's subject - ask.
cell([
  ['r8-np-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos guardados en caché, sino también los elementos de la papelera.'],
  ['r8-np-pt-1', 'Esvaziar', 'Lixo', 'A ferramenta não só apagará os ficheiros guardados no disco, mas também os itens do Lixo.'],
  ['r8-np-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file salvati nella cache, ma anche gli elementi nel Cestino.'],
  ['r8-np-fr-1', 'Vider', 'Corbeille', 'Elle non seulement supprimera les fichiers enregistrés dans le cache, mais aussi les éléments de la corbeille.'],
  ['r8-s8-it-1', 'Svuota', 'Cestino', 'Lui non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r8-s8-it-2', 'Svuota', 'Cestino', 'LEI NON SOLO ELIMINERÀ I FILE, MA ANCHE GLI ELEMENTI NEL CESTINO.'],
  ['cu900r6bh-ask-0-1', 'Vaciar', 'Papelera', 'El programa no solo borrará las miniaturas guardadas en caché, sino también todo el archivo de la Papelera.'],
], 'ask')

// CLASS (table r10a, concur (3) / (7), es IN twins - FU014's line): the indefinite article un / una directly before a noun is a group
// word - as NP LEAD (first slot; cada + noun, K2's distributive, beside them) or after an L1 word (middle and last slot), and in
// capitals - so the object stays N2A: asks (by form; main's cell: guard-rows-r10.tsv, measured before the commit).
cell([
  ['r10-in-es-f-un', 'Vaciar', 'Papelera', 'No solo eliminará un archivo de la lista del usuario, sino también los elementos de la papelera.'],
  ['r10-in-es-f-una', 'Vaciar', 'Papelera', 'No solo eliminará una copia de la agenda del usuario, sino también los elementos de la papelera.'],
  ['r10-in-es-f-cada', 'Vaciar', 'Papelera', 'No solo eliminará cada informe de la carpeta del usuario, sino también los elementos de la papelera.'],
  ['r10-in-es-m-un', 'Vaciar', 'Papelera', 'No solo eliminará las copias de un equipo del usuario, sino también los elementos de la papelera.'],
  ['r10-in-es-m-una', 'Vaciar', 'Papelera', 'No solo eliminará las copias de una carpeta del usuario, sino también los elementos de la papelera.'],
  ['r10-in-es-l-un', 'Vaciar', 'Papelera', 'No solo eliminará los informes de la carpeta de un usuario, sino también los elementos de la papelera.'],
  ['r10-in-es-l-una', 'Vaciar', 'Papelera', 'No solo eliminará los informes de la carpeta de una cuenta, sino también los elementos de la papelera.'],
  ['r10-in-es-cap-un', 'Vaciar', 'Papelera', 'NO SOLO ELIMINARÁ LAS COPIAS DE UN EQUIPO DEL USUARIO, SINO TAMBIÉN LOS ELEMENTOS DE LA PAPELERA.'],
  ['r10-in-es-cap-una', 'Vaciar', 'Papelera', 'NO SOLO ELIMINARÁ LOS INFORMES DE LA CARPETA DE UNA CUENTA, SINO TAMBIÉN LOS ELEMENTOS DE LA PAPELERA.'],
], 'ask')

// KEEP-MAIN (table r10a, W_ONE_ES - the es twins of the rows above, same slot): uno / una standing alone as the W token in the
// group-led first slot, the middle and the last slot and in capitals (and 'cada uno de los ...', the C1 shape, with two links) - no
// N2A: main's answer (by reading; guard-rows-r10.tsv). es 'una' (with un / unos / unas) is a determiner of main's (arm.word refuses
// it), so W_ONE_ES does its work on 'uno'. The K1A subjects Un / Una (r7a-sg-es-un / -una) and it Uno / Una (r7a-sg-it-uno / -una)
// above ask on main and are never read by W_ONE_ES.
cell([
  ['r10-one-es-f-uno', 'Vaciar', 'Papelera', 'No solo eliminará el uno de la lista del usuario, sino también los elementos de la papelera.'],
  ['r10-one-es-f-una', 'Vaciar', 'Papelera', 'No solo eliminará la una de la agenda del usuario, sino también los elementos de la papelera.'],
  ['r10-one-es-f-cada', 'Vaciar', 'Papelera', 'No solo eliminará cada uno de los informes del equipo, sino también los elementos de la papelera.'],
  ['r10-one-es-m-uno', 'Vaciar', 'Papelera', 'No solo eliminará las copias de uno de los equipos, sino también los elementos de la papelera.'],
  ['r10-one-es-m-una', 'Vaciar', 'Papelera', 'No solo eliminará las copias de una de las carpetas, sino también los elementos de la papelera.'],
  ['r10-one-es-l-uno', 'Vaciar', 'Papelera', 'No solo eliminará los informes de la carpeta de uno, sino también los elementos de la papelera.'],
  ['r10-one-es-l-una', 'Vaciar', 'Papelera', 'No solo eliminará los informes de la carpeta de una, sino también los elementos de la papelera.'],
  ['r10-one-es-cap-uno', 'Vaciar', 'Papelera', 'NO SOLO ELIMINARÁ LAS COPIAS DE UNO DE LOS EQUIPOS, SINO TAMBIÉN LOS ELEMENTOS DE LA PAPELERA.'],
  ['r10-one-es-cap-una', 'Vaciar', 'Papelera', 'NO SOLO ELIMINARÁ LOS INFORMES DE LA CARPETA DE UNA, SINO TAMBIÉN LOS ELEMENTOS DE LA PAPELERA.'],
], 'free')

// CLASS (table r10a, concur (3) / (7), pt / it / fr IN twins): the indefinite article directly before a noun - pt um / uma, it uno /
// una / un', fr un / une - as NP LEAD (first slot) or as the group word after an L1 word (middle and last slot): N2A, asks (by
// form; guard-rows-r10.tsv, measured before the commit).
cell([
  ['r10-in-pt-f-um', 'Esvaziar', 'Lixo', 'Não só apagará um arquivo da lista do usuário, mas também os itens do Lixo.'],
  ['r10-in-pt-f-uma', 'Esvaziar', 'Lixo', 'Não só apagará uma cópia da agenda do usuário, mas também os itens do Lixo.'],
  ['r10-in-pt-m-um', 'Esvaziar', 'Lixo', 'Não só apagará as cópias de um disco do usuário, mas também os itens do Lixo.'],
  ['r10-in-pt-m-uma', 'Esvaziar', 'Lixo', 'Não só apagará as cópias de uma pasta do usuário, mas também os itens do Lixo.'],
  ['r10-in-pt-l-um', 'Esvaziar', 'Lixo', 'Não só apagará os relatórios da pasta de um usuário, mas também os itens do Lixo.'],
  ['r10-in-pt-l-uma', 'Esvaziar', 'Lixo', 'Não só apagará os relatórios da pasta de uma conta, mas também os itens do Lixo.'],
  ['r10-in-it-f-uno', 'Svuota', 'Cestino', 'Non solo eliminerà uno schema della cartella del disco, ma anche gli elementi nel Cestino.'],
  ['r10-in-it-f-una', 'Svuota', 'Cestino', 'Non solo eliminerà una copia della cartella del disco, ma anche gli elementi nel Cestino.'],
  ['r10-in-it-f-unel', 'Svuota', 'Cestino', 'Non solo eliminerà un\'agenda della cartella del disco, ma anche gli elementi nel Cestino.'],
  ['r10-in-it-m-uno', 'Svuota', 'Cestino', 'Non solo eliminerà le copie di uno schema del disco, ma anche gli elementi nel Cestino.'],
  ['r10-in-it-m-una', 'Svuota', 'Cestino', 'Non solo eliminerà le copie di una cartella del disco, ma anche gli elementi nel Cestino.'],
  ['r10-in-it-m-unel', 'Svuota', 'Cestino', 'Non solo eliminerà le copie di un\'agenda del disco, ma anche gli elementi nel Cestino.'],
  ['r10-in-it-l-uno', 'Svuota', 'Cestino', 'Non solo eliminerà le copie della cartella di uno studente, ma anche gli elementi nel Cestino.'],
  ['r10-in-it-l-una', 'Svuota', 'Cestino', 'Non solo eliminerà le copie della cartella di una utente, ma anche gli elementi nel Cestino.'],
  ['r10-in-it-l-unel', 'Svuota', 'Cestino', 'Non solo eliminerà le copie della cartella di un\'utente, ma anche gli elementi nel Cestino.'],
  ['r10-in-fr-f-un', 'Vider', 'Corbeille', 'Il va non seulement supprimer un dossier du disque de l\'utilisateur, mais aussi les éléments de la corbeille.'],
  ['r10-in-fr-f-une', 'Vider', 'Corbeille', 'Il va non seulement supprimer une copie du disque de l\'utilisateur, mais aussi les éléments de la corbeille.'],
  ['r10-in-fr-m-un', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies d\'un disque de l\'utilisateur, mais aussi les éléments de la corbeille.'],
  ['r10-in-fr-m-une', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies d\'une page du disque, mais aussi les éléments de la corbeille.'],
  ['r10-in-fr-l-un', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies du disque d\'un utilisateur, mais aussi les éléments de la corbeille.'],
  ['r10-in-fr-l-une', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies du disque d\'une utilisatrice, mais aussi les éléments de la corbeille.'],
], 'ask')

// KEEP-MAIN (table r10a, the GAP line - the twins of the rows above, same slot): pt um / uma, it uno / una / un' and fr un / une
// standing alone in the first, middle or last W slot are main's determiners (arm.word refuses them), never W - no N2A: main's
// answer (by reading; guard-rows-r10.tsv).
cell([
  ['r10-gap-pt-f-um', 'Esvaziar', 'Lixo', 'Não só apagará o um da lista do usuário, mas também os itens do Lixo.'],
  ['r10-gap-pt-f-uma', 'Esvaziar', 'Lixo', 'Não só apagará a uma da agenda do usuário, mas também os itens do Lixo.'],
  ['r10-gap-pt-m-um', 'Esvaziar', 'Lixo', 'Não só apagará as cópias de um dos discos, mas também os itens do Lixo.'],
  ['r10-gap-pt-m-uma', 'Esvaziar', 'Lixo', 'Não só apagará as cópias de uma das pastas, mas também os itens do Lixo.'],
  ['r10-gap-pt-l-um', 'Esvaziar', 'Lixo', 'Não só apagará os relatórios da pasta de um, mas também os itens do Lixo.'],
  ['r10-gap-pt-l-uma', 'Esvaziar', 'Lixo', 'Não só apagará os relatórios da pasta de uma, mas também os itens do Lixo.'],
  ['r10-gap-it-f-uno', 'Svuota', 'Cestino', 'Non solo eliminerà l\'uno della cartella del disco, ma anche gli elementi nel Cestino.'],
  ['r10-gap-it-f-una', 'Svuota', 'Cestino', 'Non solo eliminerà l\'una della cartella del disco, ma anche gli elementi nel Cestino.'],
  ['r10-gap-it-f-unel', 'Svuota', 'Cestino', 'Non solo eliminerà il un\' della cartella del disco, ma anche gli elementi nel Cestino.'],
  ['r10-gap-it-m-uno', 'Svuota', 'Cestino', 'Non solo eliminerà le copie di uno dei dischi, ma anche gli elementi nel Cestino.'],
  ['r10-gap-it-m-una', 'Svuota', 'Cestino', 'Non solo eliminerà le copie di una delle cartelle, ma anche gli elementi nel Cestino.'],
  ['r10-gap-it-m-unel', 'Svuota', 'Cestino', 'Non solo eliminerà le copie di un\' del disco, ma anche gli elementi nel Cestino.'],
  ['r10-gap-it-l-uno', 'Svuota', 'Cestino', 'Non solo eliminerà le copie della cartella di uno, ma anche gli elementi nel Cestino.'],
  ['r10-gap-it-l-una', 'Svuota', 'Cestino', 'Non solo eliminerà le copie della cartella di una, ma anche gli elementi nel Cestino.'],
  ['r10-gap-it-l-unel', 'Svuota', 'Cestino', 'Non solo eliminerà le copie della cartella di un\', ma anche gli elementi nel Cestino.'],
  ['r10-gap-fr-f-un', 'Vider', 'Corbeille', 'Il va non seulement supprimer l\'un des dossiers du disque, mais aussi les éléments de la corbeille.'],
  ['r10-gap-fr-f-une', 'Vider', 'Corbeille', 'Il va non seulement supprimer l\'une des copies du disque, mais aussi les éléments de la corbeille.'],
  ['r10-gap-fr-m-un', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies d\'un des disques, mais aussi les éléments de la corbeille.'],
  ['r10-gap-fr-m-une', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies d\'une des pages, mais aussi les éléments de la corbeille.'],
  ['r10-gap-fr-l-un', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies du disque d\'un, mais aussi les éléments de la corbeille.'],
  ['r10-gap-fr-l-une', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies du disque d\'une, mais aussi les éléments de la corbeille.'],
], 'free')

// CLASS (table r10a, by form; guard-rows-r10.tsv, measured before the commit): a standalone numeral '1' is W (FU013; W_ONE_ES holds no
// digit); a K2 lead (todos los); 'Uno' as a W token outside es (W_ONE_ES is es only); the elided it link dell' - N2A, asks.
cell([
  ['r10-num-es-1', 'Vaciar', 'Papelera', 'No solo eliminará las copias de 1 de las carpetas, sino también los elementos de la papelera.'],
  ['r10-k2-es-1', 'Vaciar', 'Papelera', 'No solo eliminará todos los informes de la carpeta del usuario, sino también los elementos de la papelera.'],
  ['r10-scope-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les cartes du jeu de Uno, mais aussi les éléments de la corbeille.'],
  ['r10-l1-it-dell', 'Svuota', 'Cestino', 'Non solo eliminerà le copie dell\'archivio del disco, ma anche gli elementi nel Cestino.'],
], 'ask')

// KEEP-MAIN (r9a's KEEP-MAIN lines, r8c's edge and guard rows, measured on code main for r8c; both routes): three or more links, an
// added word with two links, a preposition outside L1, a subject the merged reader refuses (a K1A noun plural), a bare-infinitive
// member 2 and an en row, each with a two-link object - main's answer.
cell([
  ['r8-e-n2-es-1', 'Vaciar', 'Papelera', 'No solo eliminará las copias de seguridad de las fotos del teléfono, sino también los elementos de la papelera.'],
  ['r8-g-3l-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará as cópias de segurança das fotos do telemóvel, mas também os itens do Lixo.'],
  ['r8-g-3l-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà le copie di sicurezza delle foto del telefono, ma anche gli elementi nel Cestino.'],
  ['r8-g-3l-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies de sauvegarde des photos du téléphone, mais aussi les éléments de la corbeille.'],
  ['r8-e-n2-es-2', 'Vaciar', 'Papelera', 'No solo eliminará las copias antiguas de seguridad del teléfono, sino también los elementos de la papelera.'],
  ['r8-g-aw-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará as cópias antigas de segurança do telemóvel, mas também os itens do Lixo.'],
  ['r8-g-aw-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà le copie recenti di sicurezza del telefono, ma anche gli elementi nel Cestino.'],
  ['r8-g-aw-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies récentes de sauvegarde du téléphone, mais aussi les éléments de la corbeille.'],
  ['r8-e-n2-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará as cópias de segurança para o telemóvel, mas também os itens do Lixo.'],
  ['r8-g-pr-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà le copie di sicurezza per il telefono, ma anche gli elementi nel Cestino.'],
  ['r8-e-pl-es-1', 'Vaciar', 'Papelera', 'Las app no solo eliminarán las copias de seguridad del teléfono, sino también los elementos de la papelera.'],
  ['r8-g-pl-pt-1', 'Esvaziar', 'Lixo', 'Os app não só apagarão as cópias de segurança do telemóvel, mas também os itens do Lixo.'],
  ['r8-g-vp-es-1', 'Vaciar', 'Papelera', 'Va a no solo borrar las copias de seguridad del teléfono, sino también eliminar los elementos de la papelera.'],
  ['r8-g-vp-pt-1', 'Esvaziar', 'Lixo', 'Vai não só apagar as cópias de segurança do telemóvel, mas também eliminar os itens do Lixo.'],
  ['r8-g-vp-it-1', 'Svuota', 'Cestino', 'Sta per non solo eliminare le copie di sicurezza del telefono, ma anche cancellare gli elementi nel Cestino.'],
  ['r8-g-vp-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies de sauvegarde du téléphone, mais aussi effacer les éléments de la corbeille.'],
  ['r8-g-en-1', 'Empty', 'Trash', 'The tool won\'t only archive the copies of the files of the disk but also erase everything in the Trash.'],
], 'free')

// KEEP-MAIN (table r10a guard rows, by reading; guard-rows-r10.tsv, measured before the commit): a word after the last W (end), two
// group words in one slot (gw2), a quantifier in a group-word slot (gwx), no NP LEAD (lead), a refused subject - a common noun, it
// Egli (sub) - each with a two-link object - main's answer.
cell([
  ['r10-end-es-1', 'Vaciar', 'Papelera', 'No solo eliminará las copias de seguridad del teléfono viejo, sino también los elementos de la papelera.'],
  ['r10-end-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará as cópias de segurança do telemóvel antigo, mas também os itens do Lixo.'],
  ['r10-end-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà le copie di sicurezza del telefono vecchio, ma anche gli elementi nel Cestino.'],
  ['r10-end-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les copies de sauvegarde du téléphone ancien, mais aussi les éléments de la corbeille.'],
  ['r10-gw2-es-1', 'Vaciar', 'Papelera', 'No solo eliminará las copias de seguridad de este mi teléfono, sino también los elementos de la papelera.'],
  ['r10-gw2-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà le copie di questa mia cartella del disco, ma anche gli elementi nel Cestino.'],
  ['r10-gwx-es-1', 'Vaciar', 'Papelera', 'No solo eliminará las copias de cada carpeta del usuario, sino también los elementos de la papelera.'],
  ['r10-lead-es-1', 'Vaciar', 'Papelera', 'No solo eliminará copias de seguridad del teléfono, sino también los elementos de la papelera.'],
  ['r10-sub-pt-1', 'Esvaziar', 'Lixo', 'O usuário não só apagará as cópias de segurança do telemóvel, mas também os itens do Lixo.'],
  ['r10-sub-it-1', 'Svuota', 'Cestino', 'Egli non solo eliminerà le copie di sicurezza del telefono, ma anche gli elementi nel Cestino.'],
], 'free')

// KEEP-MAIN (table r10a, every en row - concur (7): one en row of the same frame; main asks, by reading - the en verbless frame asks
// on main, 900-A04; guard-rows-r10.tsv, measured before the commit): a two-link object - main's answer.
cell([
  ['r10-en-1', 'Empty', 'Trash', 'It will not only delete the copies of the files of the disk but also the items in the Trash.'],
], 'ask')

// CLASS (table r11b, r11a (2c): r9a's CLASS-R8-C4-N1P rows, verbatim; free on main in the cu-verifier's premise repro, both
// routes): N1P - one row per participle suffix, each with a P1 word of its arm - asks.
cell([
  ['r8-c4-np-es-ado', 'Vaciar', 'Papelera', 'No solo eliminará el archivo guardado en el disco, sino también los elementos de la papelera.'],
  ['r8-c4-np-es-ada', 'Vaciar', 'Papelera', 'No solo eliminará la copia guardada en el disco, sino también los elementos de la papelera.'],
  ['r8-c4-np-es-ido', 'Vaciar', 'Papelera', 'No solo eliminará el archivo recibido en el correo, sino también los elementos de la papelera.'],
  ['r8-c4-np-es-ida', 'Vaciar', 'Papelera', 'No solo eliminará la foto recibida en el correo, sino también los elementos de la papelera.'],
  ['r8-c4-np-es-idos', 'Vaciar', 'Papelera', 'No solo eliminará los archivos recibidos en el correo, sino también los elementos de la papelera.'],
  ['r8-c4-np-es-idas', 'Vaciar', 'Papelera', 'No solo eliminará las fotos recibidas en el correo, sino también los elementos de la papelera.'],
  ['r8-c4-np-pt-ado-em', 'Esvaziar', 'Lixo', 'Não só apagará o arquivo guardado em disco, mas também os itens do Lixo.'],
  ['r8-c4-np-pt-ada-na', 'Esvaziar', 'Lixo', 'Não só apagará a cópia guardada na nuvem, mas também os itens do Lixo.'],
  ['r8-c4-np-pt-adas-nas', 'Esvaziar', 'Lixo', 'Não só apagará as fotos guardadas nas pastas, mas também os itens do Lixo.'],
  ['r8-c4-np-pt-ido-no', 'Esvaziar', 'Lixo', 'Não só apagará o arquivo recebido no e-mail, mas também os itens do Lixo.'],
  ['r8-c4-np-pt-ida-na', 'Esvaziar', 'Lixo', 'Não só apagará a mensagem recebida na conta, mas também os itens do Lixo.'],
  ['r8-c4-np-pt-idos-nos', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos recebidos nos e-mails, mas também os itens do Lixo.'],
  ['r8-c4-np-pt-idas-em', 'Esvaziar', 'Lixo', 'Não só apagará as fotos recebidas em anexo, mas também os itens do Lixo.'],
  ['r8-c4-np-it-ato-nel', 'Svuota', 'Cestino', 'Non solo eliminerà il file salvato nel disco, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-it-ata-nella', 'Svuota', 'Cestino', 'Non solo eliminerà la copia salvata nella cartella, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-it-ate-nelle', 'Svuota', 'Cestino', 'Non solo eliminerà le foto salvate nelle cartelle, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-it-ito-in', 'Svuota', 'Cestino', 'Non solo eliminerà il documento spedito in allegato, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-it-ita-nella', 'Svuota', 'Cestino', 'Non solo eliminerà la foto inserita nella cartella, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-it-iti-nei', 'Svuota', 'Cestino', 'Non solo eliminerà i file inseriti nei documenti, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-it-ite-nelle', 'Svuota', 'Cestino', 'Non solo eliminerà le foto spedite nelle cartelle, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-it-uto-nel', 'Svuota', 'Cestino', 'Non solo eliminerà il file contenuto nel disco, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-it-uta-nella', 'Svuota', 'Cestino', 'Non solo eliminerà la copia contenuta nella cartella, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-it-uti-nei', 'Svuota', 'Cestino', 'Non solo eliminerà i file contenuti nei dischi, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-it-ute-in', 'Svuota', 'Cestino', 'Non solo eliminerà le foto ricevute in allegato, ma anche gli elementi nel Cestino.'],
  ['r8-c4-np-fr-e-dans', 'Vider', 'Corbeille', 'Il va non seulement supprimer le fichier enregistré dans le dossier, mais aussi les éléments de la corbeille.'],
  ['r8-c4-np-fr-ee-en', 'Vider', 'Corbeille', 'Il va non seulement supprimer la copie stockée en ligne, mais aussi les éléments de la corbeille.'],
  ['r8-c4-np-fr-es-en', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers stockés en mémoire, mais aussi les éléments de la corbeille.'],
  ['r8-c4-np-fr-ees-dans', 'Vider', 'Corbeille', 'Il va non seulement supprimer les photos stockées dans le dossier, mais aussi les éléments de la corbeille.'],
], 'ask')

// CLASS (table r11b, r11a (3) / r11b (a): P1 by form - it nell' with no space after it, pt num, pt neste; free on main in the
// premise repro, both routes): N1P, asks.
cell([
  ['r11-p1-it-nell', 'Svuota', 'Cestino', 'Non solo eliminerà i file salvati nell\'archivio, ma anche gli elementi nel Cestino.'],
  ['r11-p1-pt-num', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos guardados num disco, mas também os itens do Lixo.'],
  ['r11-p1-pt-neste', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos guardados neste disco, mas também os itens do Lixo.'],
], 'ask')

// KEEP-MAIN (table r11b, TABLE ANSWER on m-onetok - W_ONE_ES reads uno / una as a whole token only): an es W beginning with una
// (a name, a common noun) stays W, so the object is N2A as merged - main asks (measured), both routes.
cell([
  ['r11-onetok-es-unamuno', 'Vaciar', 'Papelera', 'No solo borrará las notas de los libros de Unamuno, sino también los elementos de la papelera.'],
  ['r11-onetok-es-unanimidad', 'Vaciar', 'Papelera', 'No solo borrará las actas de las votaciones de unanimidad, sino también los elementos de la papelera.'],
], 'ask')

// KEEP-MAIN (table r11b, main asks - measured, both routes): fr ès in the S V1 M frame ('Il supprimera non seulement ...', never
// read by the verbless reader; table r11b (b)), it Lui with a bare-infinitive member 2 and it Lui with no correlative - main's
// answer.
cell([
  ['r11-keep-fr-es', 'Vider', 'Corbeille', 'Il supprimera non seulement les fichiers enregistrés ès dossiers, mais aussi les éléments de la corbeille.'],
  ['r8-e-s8-it-3', 'Svuota', 'Cestino', 'Lui sta per non solo eliminare i file, ma anche svuotare il Cestino.'],
  ['r8-twin-s8-it', 'Svuota', 'Cestino', 'Lui eliminerà gli elementi nel Cestino.'],
], 'ask')

// KEEP-MAIN (table r11b (b), concur (3) / (7): the P1 words outside, each in N1P's place with a W after it): fr ès in r8-np-fr-1's
// FO7 frame and pt nisto / nisso / naquilo (pronoun forms, no noun led) - no N1P: main's answer (measured, both routes).
cell([
  ['r11-keep-fr-es-fo7', 'Vider', 'Corbeille', 'Elle non seulement supprimera les fichiers enregistrés ès dossiers, mais aussi les éléments de la corbeille.'],
  ['r11-keep-pt-nisto', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos guardados nisto mesmo, mas também os itens do Lixo.'],
  ['r11-keep-pt-nisso', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos guardados nisso mesmo, mas também os itens do Lixo.'],
  ['r11-keep-pt-naquilo', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos guardados naquilo mesmo, mas também os itens do Lixo.'],
], 'free')

// KEEP-MAIN (table r11b, concur (7): W_ONE_ES at N1P's two W): es uno / una standing alone as N1P's first or last W - no N1P: main's
// answer (measured, both routes). es 'una' is a determiner of main's (arm.word refuses it), so W_ONE_ES does its work on 'uno'.
cell([
  ['r11-one-es-f-uno', 'Vaciar', 'Papelera', 'No solo eliminará el uno guardado en el disco, sino también los elementos de la papelera.'],
  ['r11-one-es-f-una', 'Vaciar', 'Papelera', 'No solo eliminará la una guardada en el disco, sino también los elementos de la papelera.'],
  ['r11-one-es-l-uno', 'Vaciar', 'Papelera', 'No solo eliminará los archivos guardados en uno, sino también los elementos de la papelera.'],
  ['r11-one-es-l-una', 'Vaciar', 'Papelera', 'No solo eliminará los archivos guardados en una, sino también los elementos de la papelera.'],
], 'free')

// KEEP-MAIN (table r11b, concur (7): S8 is it lui / lei only): it Loro, Egli, Ella, Esse, Essi and fr Lui as member 1's subject -
// no S8: main's answer (measured, both routes).
cell([
  ['r8-e-s8-it-1', 'Svuota', 'Cestino', 'Loro non solo elimineranno i file, ma anche gli elementi nel Cestino.'],
  ['r8-e-s8-it-2', 'Svuota', 'Cestino', 'Egli non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r8-g-s8-it-ella', 'Svuota', 'Cestino', 'Ella non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['r8-g-s8-it-esse', 'Svuota', 'Cestino', 'Esse non solo elimineranno i file, ma anche gli elementi nel Cestino.'],
  ['r11-s8-it-essi', 'Svuota', 'Cestino', 'Essi non solo elimineranno i file, ma anche gli elementi nel Cestino.'],
  ['r11-s8-fr-lui', 'Vider', 'Corbeille', 'Lui non seulement supprimera les fichiers, mais aussi les éléments de la corbeille.'],
], 'free')

// KEEP-MAIN (r9a's N1P edge and guard rows, verbatim): a word that is no listed participle before P1, a preposition outside P1, a
// word between W and the participle or between the participle and P1, two participles, a word after the last W, a refused K1A
// plural subject - no N1P: main's answer (measured, both routes).
cell([
  ['r8-e-np-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos viejos en caché, sino también los elementos de la papelera.'],
  ['r8-g-np-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os ficheiros antigos no disco, mas também os itens do Lixo.'],
  ['r8-g-np-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file vecchi nella cache, ma anche gli elementi nel Cestino.'],
  ['r8-g-np-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers anciens dans le cache, mais aussi les éléments de la corbeille.'],
  ['r8-e-np-es-2', 'Vaciar', 'Papelera', 'No solo eliminará los archivos guardados para el usuario, sino también los elementos de la papelera.'],
  ['r8-g-pr-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers enregistrés sur le disque, mais aussi les éléments de la corbeille.'],
  ['r8-g-wb-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos viejos guardados en caché, sino también los elementos de la papelera.'],
  ['r8-g-wb-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers anciens enregistrés dans le cache, mais aussi les éléments de la corbeille.'],
  ['r8-e-np-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file salvati ieri nella cache, ma anche gli elementi nel Cestino.'],
  ['r8-g-wb-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os ficheiros guardados ontem no disco, mas também os itens do Lixo.'],
  ['r8-g-2p-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos copiados guardados en caché, sino también los elementos de la papelera.'],
  ['r8-g-2p-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os ficheiros copiados guardados no disco, mas também os itens do Lixo.'],
  ['r8-g-2p-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file copiati salvati nella cache, ma anche gli elementi nel Cestino.'],
  ['r8-g-2p-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers copiés enregistrés dans le cache, mais aussi les éléments de la corbeille.'],
  ['r8-e-np-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará os ficheiros guardados no disco externo, mas também os itens do Lixo.'],
  ['r8-g-wa-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los archivos guardados en caché local, sino también los elementos de la papelera.'],
  ['r8-g-wa-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i file salvati nella cache locale, ma anche gli elementi nel Cestino.'],
  ['r8-g-wa-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers enregistrés dans le cache local, mais aussi les éléments de la corbeille.'],
  ['r8-g-pl-it-1', 'Svuota', 'Cestino', 'Le app non solo elimineranno i file salvati nella cache, ma anche gli elementi nel Cestino.'],
], 'free')

// KEEP-MAIN (table r11b, concur (7) fresh twins): a word between W and the participle (wb) or between the participle and P1 (pw),
// a K2 head (todos, cada, tutti, tous), no head, two group words after P1, a determiner as the last W, a participle off the suffix
// list (os), a bare-infinitive member 2 after N1P (vp) - no N1P borrow: main's answer (measured, both routes).
cell([
  ['r11-e-wb-pt', 'Esvaziar', 'Lixo', 'Não só apagará os ficheiros antigos guardados no disco, mas também os itens do Lixo.'],
  ['r11-e-wb-it', 'Svuota', 'Cestino', 'Non solo eliminerà i file vecchi salvati nella cache, ma anche gli elementi nel Cestino.'],
  ['r11-e-pw-es', 'Vaciar', 'Papelera', 'No solo eliminará los archivos guardados ayer en caché, sino también los elementos de la papelera.'],
  ['r11-e-pw-fr', 'Vider', 'Corbeille', 'Elle non seulement supprimera les fichiers enregistrés hier dans le cache, mais aussi les éléments de la corbeille.'],
  ['r11-e-k2-es', 'Vaciar', 'Papelera', 'No solo eliminará todos los archivos guardados en caché, sino también los elementos de la papelera.'],
  ['r11-e-k2-es-cada', 'Vaciar', 'Papelera', 'No solo eliminará cada archivo guardado en caché, sino también los elementos de la papelera.'],
  ['r11-e-k2-pt', 'Esvaziar', 'Lixo', 'Não só apagará todos os ficheiros guardados no disco, mas também os itens do Lixo.'],
  ['r11-e-k2-it', 'Svuota', 'Cestino', 'Non solo eliminerà tutti i file salvati nella cache, ma anche gli elementi nel Cestino.'],
  ['r11-e-k2-fr', 'Vider', 'Corbeille', 'Elle non seulement supprimera tous les fichiers enregistrés dans le cache, mais aussi les éléments de la corbeille.'],
  ['r11-e-lead-es', 'Vaciar', 'Papelera', 'No solo eliminará archivos guardados en caché, sino también los elementos de la papelera.'],
  ['r11-e-gw2-it', 'Svuota', 'Cestino', 'Non solo eliminerà i file salvati in una mia cartella, ma anche gli elementi nel Cestino.'],
  ['r11-e-det-it', 'Svuota', 'Cestino', 'Non solo eliminerà i file salvati nel mio, ma anche gli elementi nel Cestino.'],
  ['r11-e-os-es', 'Vaciar', 'Papelera', 'No solo eliminará los archivos abiertos en el disco, sino también los elementos de la papelera.'],
  ['r11-e-os-pt', 'Esvaziar', 'Lixo', 'Não só apagará os ficheiros abertos no disco, mas também os itens do Lixo.'],
  ['r11-e-os-it', 'Svuota', 'Cestino', 'Non solo eliminerà i file messi nella cartella, ma anche gli elementi nel Cestino.'],
  ['r11-e-os-fr', 'Vider', 'Corbeille', 'Elle non seulement supprimera les fichiers mis dans le dossier, mais aussi les éléments de la corbeille.'],
  ['r11-e-vp-es', 'Vaciar', 'Papelera', 'Va a no solo borrar los archivos guardados en caché, sino también eliminar los elementos de la papelera.'],
], 'free')
