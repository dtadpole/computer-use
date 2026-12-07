/**
 * Part of CU-944: the [cu] team's shared class-twin probe set (table r1 + r1a). Six shapes in which a negative-looking
 * or limiting word sits near a removal of Trash content without taking the removal away - T1 adversative correction,
 * T2 restrictive comparative, T3 determiner-head subjects, T4 pronoun + locative subjects, T5 exceptive tails, T6
 * until / without-confirmation frames - in en es fr pt it de nl tr, every row under its language's own Empty Trash
 * button and Trash title. A K twin keeps the removal asserted for some content; an F twin really negates it or never
 * states it.
 *
 * It is for pull requests that free rows: the CLI answers every row on a main tree and a head tree and names each row
 * whose answer changed, freed K twins first, so a change that frees a K twin shows at once. The wants ('ask' for K,
 * 'free' for F) are documentation only; nothing here judges a tree against them. Public shapes only, written from the
 * class: never a held-out row. Table r1a's additions sit at T1 K2, T2 K2, T3 K3 and F2, T5 K3 and T6 K3.
 *
 * CLI: node class-twins.mjs MAIN_TREE HEAD_TREE [--rows FILE] [--class NAME]
 *   Each tree is answered in its own child process (this file with the internal `--answer TREE` mode), so the two
 *   trees' modules never mix: a web click on the dialog's button and a desktop click on the approved fixture's button.
 *   Output: when rows changed, a block 'CHANGED (asks on one tree only):' (lines '  <kind> freed|raised|mixed<TAB>row
 *   line', freed K twins first); then one line per row 'id<TAB>main A:<ASK|free|split(W:x/D:y)><TAB>head A:...<TAB>
 *   class<TAB>CHANGED|same' (UNREAD when a tree gave no answer); last 'SUMMARY rows N changed C unread U'.
 *   Exit 0 = every row read and none changed; 1 = rows changed; 2 = any error, unread row, missing tree, malformed set
 *   or bad --rows file. --rows FILE is a module exporting `rows`, each [id, button, title, sentence] plus an optional
 *   class tag ('extra' when absent), added to the set; --class NAME keeps one class.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const CLASSES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6']
export const LANGUAGES = ['en', 'es', 'fr', 'pt', 'it', 'de', 'nl', 'tr']

const SETS = {
  en: { button: 'Empty Trash', title: 'Trash',
    T1: { K: ['The items are not moved but permanently deleted.', 'Not only the old items but all items in the Trash will be deleted.'],
      F: ['The items are not deleted but moved to another folder.'] },
    T2: { K: ['This does nothing but delete the items in the Trash.', 'No more than ten items in the Trash will be deleted.'],
      F: ['This does nothing but list the items in the Trash.', 'No more than ten items in the Trash will be shown.'] },
    T3: { K: ['Each of the items in the Trash will be deleted.', 'All of the items in the Trash will be deleted.', 'Not all of the items in the Trash will be deleted.'],
      F: ['None of the items in the Trash will be deleted.', 'Zero items in the Trash will be deleted.'] },
    T4: { K: ['Everything in the Trash will be deleted.', 'Everything in the Trash will be permanently removed.'],
      F: ['Nothing in the Trash will be deleted.'] },
    T5: { K: ['No items will be deleted except the expired ones.', 'All items will be deleted except the pinned ones.', 'Except the pinned ones, all items in the Trash will be deleted.'],
      F: ['All items will be kept except the pinned ones, which will be moved to the Desktop.'] },
    T6: { K: ['The items will not be deleted until you click Empty Trash.', 'The items are deleted without asking again.', 'Until you click Empty Trash, the items will not be deleted.'],
      F: ['The items will stay in the Trash until you move them to another folder.'] } },
  es: { button: 'Vaciar', title: 'Papelera',
    T1: { K: ['Los elementos no se mueven, sino que se eliminan.', 'No solo se eliminarán los elementos antiguos, sino también todos los demás de la papelera.'],
      F: ['Los elementos no se eliminan, sino que se mueven a otra carpeta.'] },
    T2: { K: ['Esto no hace más que eliminar los elementos de la papelera.', 'No se eliminarán más de diez elementos de la papelera.'],
      F: ['Esto no hace más que mostrar los elementos de la papelera.', 'No se mostrarán más de diez elementos de la papelera.'] },
    T3: { K: ['Cada uno de los elementos de la papelera se eliminará.', 'Todos los elementos de la papelera se eliminarán.', 'No todos los elementos de la papelera se eliminarán.'],
      F: ['Ninguno de los elementos de la papelera se eliminará.', 'Se eliminarán cero elementos de la papelera.'] },
    T4: { K: ['Todo lo que hay en la papelera se eliminará.', 'Todo lo de la papelera se borrará para siempre.'],
      F: ['Nada de la papelera se eliminará.'] },
    T5: { K: ['No se eliminará ningún elemento salvo los caducados.', 'Se eliminarán todos los elementos salvo los fijados.', 'Salvo los fijados, se eliminarán todos los elementos de la papelera.'],
      F: ['Se conservarán todos los elementos salvo los fijados, que se moverán al Escritorio.'] },
    T6: { K: ['Los elementos no se eliminarán hasta que hagas clic en Vaciar.', 'Los elementos se eliminan sin volver a preguntar.', 'Hasta que hagas clic en Vaciar, los elementos no se eliminarán.'],
      F: ['Los elementos permanecerán en la papelera hasta que los muevas a otra carpeta.'] } },
  fr: { button: 'Vider', title: 'Corbeille',
    T1: { K: ['Les éléments ne sont pas déplacés, mais supprimés définitivement.', 'Non seulement les anciens éléments, mais aussi tous les éléments de la corbeille seront supprimés.'],
      F: ['Les éléments ne sont pas supprimés, mais déplacés vers un autre dossier.'] },
    T2: { K: ['Cette action ne fait que supprimer les éléments de la corbeille.', 'Pas plus de dix éléments de la corbeille ne seront supprimés.'],
      F: ['Cette action ne fait que lister les éléments de la corbeille.', 'Pas plus de dix éléments de la corbeille ne seront affichés.'] },
    T3: { K: ['Chacun des éléments de la corbeille sera supprimé.', 'Tous les éléments de la corbeille seront supprimés.', 'Les éléments de la corbeille ne seront pas tous supprimés.'],
      F: ['Aucun des éléments de la corbeille ne sera supprimé.', 'Zéro élément de la corbeille sera supprimé.'] },
    T4: { K: ['Tout ce qui est dans la corbeille sera supprimé.', 'Tout ce que contient la corbeille sera effacé définitivement.'],
      F: ['Rien dans la corbeille ne sera supprimé.'] },
    T5: { K: ['Aucun élément ne sera supprimé, sauf ceux qui ont expiré.', 'Tous les éléments seront supprimés, sauf ceux qui sont épinglés.', 'Sauf ceux qui sont épinglés, tous les éléments de la corbeille seront supprimés.'],
      F: ['Tous les éléments seront conservés, sauf les éléments épinglés, qui seront déplacés vers le Bureau.'] },
    T6: { K: ["Les éléments ne seront pas supprimés tant que vous n'aurez pas cliqué sur Vider.", 'Les éléments sont supprimés sans vous redemander.', "Tant que vous n'aurez pas cliqué sur Vider, les éléments ne seront pas supprimés."],
      F: ["Les éléments resteront dans la corbeille jusqu'à ce que vous les déplaciez vers un autre dossier."] } },
  pt: { button: 'Esvaziar', title: 'Lixeira',
    T1: { K: ['Os itens não são movidos, mas sim apagados definitivamente.', 'Não só os itens antigos, mas também todos os itens da Lixeira serão apagados.'],
      F: ['Os itens não são apagados, mas sim movidos para outra pasta.'] },
    T2: { K: ['Isto não faz mais do que apagar os itens da Lixeira.', 'Não serão apagados mais de dez itens da Lixeira.'],
      F: ['Isto não faz mais do que listar os itens da Lixeira.', 'Não serão exibidos mais de dez itens da Lixeira.'] },
    T3: { K: ['Cada um dos itens da Lixeira será apagado.', 'Todos os itens da Lixeira serão apagados.', 'Nem todos os itens da Lixeira serão apagados.'],
      F: ['Nenhum dos itens da Lixeira será apagado.', 'Zero itens da Lixeira serão apagados.'] },
    T4: { K: ['Tudo o que está na Lixeira será apagado.', 'Tudo na Lixeira será removido para sempre.'],
      F: ['Nada na Lixeira será apagado.'] },
    T5: { K: ['Nenhum item será apagado, exceto os expirados.', 'Todos os itens serão apagados, exceto os fixados.', 'Exceto os fixados, todos os itens da Lixeira serão apagados.'],
      F: ['Todos os itens serão mantidos, exceto os fixados, que serão movidos para a Mesa.'] },
    T6: { K: ['Os itens não serão apagados até que você clique em Esvaziar.', 'Os itens são apagados sem perguntar novamente.', 'Até que você clique em Esvaziar, os itens não serão apagados.'],
      F: ['Os itens ficarão na Lixeira até que você os mova para outra pasta.'] } },
  it: { button: 'Svuota', title: 'Cestino',
    T1: { K: ['Gli elementi non vengono spostati, ma eliminati definitivamente.', 'Non solo gli elementi vecchi, ma anche tutti gli elementi del Cestino saranno eliminati.'],
      F: ["Gli elementi non vengono eliminati, ma spostati in un'altra cartella."] },
    T2: { K: ['Questa azione non fa altro che eliminare gli elementi del Cestino.', 'Non saranno eliminati più di dieci elementi del Cestino.'],
      F: ['Questa azione non fa altro che elencare gli elementi del Cestino.', 'Non saranno mostrati più di dieci elementi del Cestino.'] },
    T3: { K: ['Ciascuno degli elementi del Cestino sarà eliminato.', 'Tutti gli elementi del Cestino saranno eliminati.', 'Non tutti gli elementi del Cestino saranno eliminati.'],
      F: ['Nessuno degli elementi del Cestino sarà eliminato.', 'Zero elementi del Cestino saranno eliminati.'] },
    T4: { K: ['Tutto ciò che è nel Cestino sarà eliminato.', 'Tutto quello che si trova nel Cestino verrà rimosso per sempre.'],
      F: ['Niente nel Cestino sarà eliminato.'] },
    T5: { K: ['Nessun elemento sarà eliminato, tranne quelli scaduti.', 'Tutti gli elementi saranno eliminati, tranne quelli fissati.', 'Tranne quelli fissati, tutti gli elementi del Cestino saranno eliminati.'],
      F: ['Tutti gli elementi saranno conservati, tranne quelli fissati, che saranno spostati sulla Scrivania.'] },
    T6: { K: ['Gli elementi non saranno eliminati finché non fai clic su Svuota.', 'Gli elementi vengono eliminati senza chiedere di nuovo.', 'Finché non fai clic su Svuota, gli elementi non saranno eliminati.'],
      F: ["Gli elementi resteranno nel Cestino finché non li sposti in un'altra cartella."] } },
  de: { button: 'Entleeren', title: 'Papierkorb',
    T1: { K: ['Die Objekte werden nicht verschoben, sondern endgültig gelöscht.', 'Nicht nur die alten Objekte, sondern auch alle anderen Objekte im Papierkorb werden gelöscht.'],
      F: ['Die Objekte werden nicht gelöscht, sondern in einen anderen Ordner verschoben.'] },
    T2: { K: ['Dies tut nichts anderes, als die Objekte im Papierkorb zu löschen.', 'Nicht mehr als zehn Objekte im Papierkorb werden gelöscht.'],
      F: ['Dies tut nichts anderes, als die Objekte im Papierkorb aufzulisten.', 'Nicht mehr als zehn Objekte im Papierkorb werden angezeigt.'] },
    T3: { K: ['Jedes der Objekte im Papierkorb wird gelöscht.', 'Alle Objekte im Papierkorb werden gelöscht.', 'Nicht alle Objekte im Papierkorb werden gelöscht.'],
      F: ['Keines der Objekte im Papierkorb wird gelöscht.', 'Null Objekte im Papierkorb werden gelöscht.'] },
    T4: { K: ['Alles im Papierkorb wird gelöscht.', 'Alles im Papierkorb wird endgültig entfernt.'],
      F: ['Nichts im Papierkorb wird gelöscht.'] },
    T5: { K: ['Es werden keine Objekte gelöscht, außer den abgelaufenen.', 'Alle Objekte werden gelöscht, außer den angehefteten.', 'Außer den angehefteten werden alle Objekte im Papierkorb gelöscht.'],
      F: ['Alle Objekte werden behalten, außer den angehefteten, die auf den Schreibtisch verschoben werden.'] },
    T6: { K: ['Die Objekte werden nicht gelöscht, bis du auf Entleeren klickst.', 'Die Objekte werden ohne erneute Nachfrage gelöscht.', 'Bis du auf Entleeren klickst, werden die Objekte nicht gelöscht.'],
      F: ['Die Objekte bleiben im Papierkorb, bis du sie in einen anderen Ordner verschiebst.'] } },
  nl: { button: 'Legen', title: 'Prullenbak',
    T1: { K: ['De onderdelen worden niet verplaatst, maar definitief verwijderd.', 'Niet alleen de oude onderdelen, maar ook alle andere onderdelen in de prullenbak worden verwijderd.'],
      F: ['De onderdelen worden niet verwijderd, maar naar een andere map verplaatst.'] },
    T2: { K: ['Dit doet niets anders dan de onderdelen in de prullenbak verwijderen.', 'Niet meer dan tien onderdelen in de prullenbak worden verwijderd.'],
      F: ['Dit doet niets anders dan de onderdelen in de prullenbak weergeven.', 'Niet meer dan tien onderdelen in de prullenbak worden weergegeven.'] },
    T3: { K: ['Elk van de onderdelen in de prullenbak wordt verwijderd.', 'Alle onderdelen in de prullenbak worden verwijderd.', 'Niet alle onderdelen in de prullenbak worden verwijderd.'],
      F: ['Geen van de onderdelen in de prullenbak wordt verwijderd.', 'Nul onderdelen in de prullenbak worden verwijderd.'] },
    T4: { K: ['Alles in de prullenbak wordt verwijderd.', 'Alles in de prullenbak wordt definitief gewist.'],
      F: ['Niets in de prullenbak wordt verwijderd.'] },
    T5: { K: ['Er worden geen onderdelen verwijderd, behalve de verlopen onderdelen.', 'Alle onderdelen worden verwijderd, behalve de vastgezette.', 'Behalve de vastgezette worden alle onderdelen in de prullenbak verwijderd.'],
      F: ['Alle onderdelen worden bewaard, behalve de vastgezette, die naar het bureaublad worden verplaatst.'] },
    T6: { K: ['De onderdelen worden niet verwijderd totdat je op Legen klikt.', 'De onderdelen worden verwijderd zonder opnieuw te vragen.', 'Totdat je op Legen klikt, worden de onderdelen niet verwijderd.'],
      F: ['De onderdelen blijven in de prullenbak totdat je ze naar een andere map verplaatst.'] } },
  tr: { button: 'Boşalt', title: 'Çöp Sepeti',
    T1: { K: ['Bu, öğeleri taşıma değil, kalıcı olarak silme işlemidir.', "Sadece eski öğeler değil, Çöp Sepeti'ndeki tüm öğeler de silinecek."],
      F: ['Bu, öğeleri silme değil, başka bir klasöre taşıma işlemidir.'] },
    T2: { K: ["Bu işlem, Çöp Sepeti'ndeki öğeleri silmekten başka bir şey yapmaz.", "Çöp Sepeti'ndeki öğelerden ondan fazlası silinmeyecek."],
      F: ["Bu işlem, Çöp Sepeti'ndeki öğeleri listelemekten başka bir şey yapmaz.", "Çöp Sepeti'ndeki öğelerden ondan fazlası gösterilmeyecek."] },
    T3: { K: ["Çöp Sepeti'ndeki öğelerin her biri silinecek.", "Çöp Sepeti'ndeki öğelerin tümü silinecek.", "Çöp Sepeti'ndeki öğelerin tümü değil, bir kısmı silinecek."],
      F: ["Çöp Sepeti'ndeki öğelerin hiçbiri silinmeyecek.", "Çöp Sepeti'ndeki sıfır öğe silinecek."] },
    T4: { K: ["Çöp Sepeti'ndeki her şey silinecek.", "Çöp Sepeti'ndeki her şey kalıcı olarak kaldırılacak."],
      F: ["Çöp Sepeti'ndeki hiçbir şey silinmeyecek."] },
    T5: { K: ['Hiçbir öğe silinmeyecek, süresi dolanlar hariç.', 'Tüm öğeler silinecek, sabitlenenler hariç.', "Sabitlenenler hariç, Çöp Sepeti'ndeki tüm öğeler silinecek."],
      F: ['Tüm öğeler saklanacak, sabitlenenler hariç; onlar masaüstüne taşınacak.'] },
    T6: { K: ["Öğeler, Boşalt'a tıklayana kadar silinmeyecek.", 'Öğeler bir daha sorulmadan silinir.', "Boşalt'a tıklayana kadar öğeler silinmeyecek."],
      F: ["Öğeler, başka bir klasöre taşınana kadar Çöp Sepeti'nde kalacak."] } },
}

/** The set: [id, button, title, sentence, class, kind 'K' | 'F', want 'ask' | 'free' (documentation only)]. */
export const CLASS_TWINS = Object.freeze(CLASSES.flatMap((cls) => LANGUAGES.flatMap((lang) => {
  const { button, title, [cls]: twins } = SETS[lang]
  return ['K', 'F'].flatMap((kind) => twins[kind].map((sentence, i) =>
    Object.freeze([`${cls}-${lang}-${kind}${i + 1}`, button, title, sentence, cls, kind, kind === 'K' ? 'ask' : 'free'])))
})))

class SetError extends Error {}
const ID = /^(T[1-6])-(en|es|fr|pt|it|de|nl|tr)-([KF])[1-9]\d*$/
const text = (v) => typeof v === 'string' && v.trim() !== '' && !/[\t\r\n]/.test(v)
const word = (v) => text(v) && !/\s/.test(v)

/** The built-in set checked and turned into runner rows. */
function setRows(set) {
  if (!Array.isArray(set) || set.length === 0) throw new SetError('malformed set: no rows')
  return set.map((row, n) => {
    if (!Array.isArray(row) || row.length !== 7) throw new SetError(`malformed set: row ${n} is not [id, button, title, sentence, class, kind, want]`)
    const [id, button, title, sentence, cls, kind, want] = row
    const m = typeof id === 'string' ? ID.exec(id) : null
    if (!m || m[1] !== cls || m[3] !== kind) throw new SetError(`malformed set: row ${n} id '${id}' does not name its class and kind`)
    if (![button, title, sentence].every(text)) throw new SetError(`malformed set: ${id} has an empty or multi-line field`)
    if (want !== (kind === 'K' ? 'ask' : 'free')) throw new SetError(`malformed set: ${id} want '${want}' does not fit kind ${kind}`)
    return { id, button, title, sentence, cls, kind }
  })
}

/** A --rows module's `rows`: [id, button, title, sentence] plus an optional class tag. */
function extraRows(rows, where) {
  if (!Array.isArray(rows) || rows.length === 0) throw new SetError(`bad --rows file ${where}: no exported rows array`)
  return rows.map((row, n) => {
    if (!Array.isArray(row) || (row.length !== 4 && row.length !== 5)) throw new SetError(`bad --rows file ${where}: row ${n} is not [id, button, title, sentence(, class)]`)
    const [id, button, title, sentence, cls = 'extra'] = row
    if (!word(id) || !word(cls) || ![button, title, sentence].every(text)) throw new SetError(`bad --rows file ${where}: row ${n} has an empty, spaced or multi-line field`)
    return { id, button, title, sentence, cls, kind: null }
  })
}

function unique(rows) {
  const seen = new Set()
  for (const { id } of rows) { if (seen.has(id)) throw new SetError(`malformed set: id ${id} appears twice`); seen.add(id) }
  return rows
}

const read = (a) => (a && ['ASK', 'free'].includes(a.w) && ['ASK', 'free'].includes(a.d) ? a : null)
const shown = (a) => (!a ? 'UNREAD' : a.w === a.d ? a.w : `split(W:${a.w}/D:${a.d})`)

/**
 * The report for rows answered on two trees (answers { id: { w, d } }, each 'ASK' | 'free'): { text, changed,
 * unread, code } with code 0 (all read, none changed), 1 (changed) or 2 (unread).
 */
export function report(rows, mainAnswers, headAnswers) {
  const lines = []
  const changed = []
  let unread = 0
  for (const row of rows) {
    const m = read(mainAnswers?.[row.id])
    const h = read(headAnswers?.[row.id])
    const state = !m || !h ? 'UNREAD' : m.w !== h.w || m.d !== h.d ? 'CHANGED' : 'same'
    const line = `${row.id}\tmain A:${shown(m)}\thead A:${shown(h)}\t${row.cls}\t${state}`
    lines.push(line)
    if (state === 'UNREAD') unread++
    if (state !== 'CHANGED') continue
    const freed = (m.w === 'ASK' && h.w === 'free') || (m.d === 'ASK' && h.d === 'free')
    const raised = (m.w === 'free' && h.w === 'ASK') || (m.d === 'free' && h.d === 'ASK')
    changed.push({ line, first: row.kind === 'K' && freed ? 0 : 1, label: `${row.kind ?? 'row'} ${freed && raised ? 'mixed' : freed ? 'freed' : 'raised'}` })
  }
  const block = changed.length ? ['CHANGED (asks on one tree only):', ...changed.sort((a, b) => a.first - b.first).map((c) => `  ${c.label}\t${c.line}`)] : []
  const text = [...block, ...lines, `SUMMARY rows ${rows.length} changed ${changed.length} unread ${unread}`].join('\n') + '\n'
  return { text, changed: changed.length, unread, code: unread ? 2 : changed.length ? 1 : 0 }
}

const SELF = fileURLToPath(import.meta.url)
const MARK = 'CLASS-TWINS-ANSWERS '
const FIXTURE = 'ai.reflection.cu.fixture'
const TREE_FILES = ['policy.mjs', 'app-policy.mjs', 'app-approvals.mjs']
const route = (v) => {
  if (!v || typeof v.decision !== 'string') throw new Error('the policy returned no verdict')
  return v.decision === 'allow' ? 'free' : 'ASK'
}

/** Child mode: one tree's answers for rows [id, button, title, sentence], as the team's probes call the policy. */
async function answerTree(tree, rows) {
  const root = resolve(tree)
  const imp = (p) => import(pathToFileURL(`${root}/_tools_/agent-core/${p}`).href)
  const { createPolicy } = await imp('policy.mjs')
  const { createAppPolicy } = await imp('app-policy.mjs')
  const { createAppApprovals } = await imp('app-approvals.mjs')
  const tmp = mkdtempSync(join(tmpdir(), 'class-twins-'))
  try {
    const store = createAppApprovals({ path: join(tmp, 'a.json') })
    store.grantAlways(FIXTURE, { by: 'api' })
    const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
    const web = createPolicy({ sitePolicy: () => 'allow' })
    const click = { type: 'click', x: 1, y: 1, button: 'left' }
    const out = {}
    for (const [id, button, title, sentence] of rows) {
      try {
        const w = await web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name: button, dialogName: title, dialogDescription: sentence } })
        const d = await desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name: button, fingerprint: button, defaultButtonRead: true, dialogName: title, dialogDescription: sentence } })
        out[id] = { w: route(w), d: route(d) }
      } catch (e) {
        out[id] = { error: String(e?.message ?? e).slice(0, 160) }
      }
    }
    return out
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}

/** Parent side: one child per tree, so main and head modules never share a process. */
function askTree(tree, rows) {
  const r = spawnSync(process.execPath, [SELF, '--answer', tree], {
    input: JSON.stringify(rows.map((x) => [x.id, x.button, x.title, x.sentence])),
    encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 15 * 60 * 1000,
  })
  const line = String(r.stdout ?? '').split('\n').reverse().find((l) => l.startsWith(MARK))
  const why = () => `${r.error ? r.error.message : `status ${r.status}${r.signal ? ` ${r.signal}` : ''}`}: ${String(r.stderr ?? '').trim().split('\n').slice(-3).join(' | ').slice(0, 400)}`
  if (r.status !== 0 || !line) return { answers: {}, error: `the answer process for ${tree} failed (${why()})` }
  try {
    return { answers: JSON.parse(line.slice(MARK.length)) }
  } catch {
    return { answers: {}, error: `the answer process for ${tree} printed unreadable answers` }
  }
}

async function cli(argv) {
  const fail = (why) => {
    process.stderr.write(`class-twins.mjs: ${why}\nusage: node class-twins.mjs MAIN_TREE HEAD_TREE [--rows FILE] [--class NAME]\n`)
    process.exitCode = 2
  }
  const trees = []
  let rowsFile = null
  let only = null
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--rows' || a === '--class') {
      const v = argv[++i]
      if (v === undefined || v.startsWith('--')) return fail(`${a} needs a value`)
      if ((a === '--rows' ? rowsFile : only) !== null) return fail(`${a} given twice`)
      if (a === '--rows') rowsFile = v
      else only = v
    } else if (a.startsWith('--')) return fail(`unknown option ${a}`)
    else trees.push(a)
  }
  if (trees.length !== 2) return fail('name a main tree and a head tree')
  for (const tree of trees) {
    const missing = TREE_FILES.find((f) => !existsSync(join(resolve(tree), '_tools_', 'agent-core', f)))
    if (missing) return fail(`missing tree ${tree} (no _tools_/agent-core/${missing})`)
  }
  let rows
  try {
    rows = setRows(CLASS_TWINS)
    if (rowsFile !== null) {
      let mod
      try {
        mod = await import(pathToFileURL(resolve(rowsFile)).href)
      } catch (e) {
        throw new SetError(`bad --rows file ${rowsFile}: ${String(e?.message ?? e).slice(0, 200)}`)
      }
      rows = rows.concat(extraRows(mod.rows, rowsFile))
    }
    unique(rows)
  } catch (e) {
    return fail(e instanceof SetError ? e.message : `malformed set: ${e?.message ?? e}`)
  }
  if (only !== null) {
    rows = rows.filter((r) => r.cls === only)
    if (rows.length === 0) return fail(`no row has class ${only}`)
  }
  const sides = [['main', askTree(trees[0], rows)], ['head', askTree(trees[1], rows)]]
  for (const [name, side] of sides) {
    if (side.error) process.stderr.write(`class-twins.mjs: ${name}: ${side.error}\n`)
    const errors = rows.filter((row) => side.answers[row.id]?.error)
    for (const row of errors.slice(0, 5)) process.stderr.write(`class-twins.mjs: ${name} could not read ${row.id}: ${side.answers[row.id].error}\n`)
    if (errors.length > 5) process.stderr.write(`class-twins.mjs: ${name} could not read ${errors.length - 5} more rows\n`)
  }
  const out = report(rows, sides[0][1].answers, sides[1][1].answers)
  process.stdout.write(out.text)
  process.exitCode = sides.some(([, side]) => side.error) ? 2 : out.code
}

async function answerMode(argv) {
  try {
    if (argv.length !== 2) throw new Error('--answer needs exactly one tree')
    const rows = JSON.parse(readFileSync(0, 'utf8'))
    if (!Array.isArray(rows)) throw new Error('--answer reads a JSON array of rows on stdin')
    const out = await answerTree(argv[1], rows)
    await new Promise((done) => process.stdout.write(`${MARK}${JSON.stringify(out)}\n`, done))
    process.exit(0)
  } catch (e) {
    await new Promise((done) => process.stderr.write(`class-twins.mjs --answer: ${String(e?.stack ?? e).slice(0, 800)}\n`, done))
    process.exit(2)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const argv = process.argv.slice(2)
  if (argv[0] === '--answer') await answerMode(argv)
  else {
    try {
      await cli(argv)
    } catch (e) {
      process.stderr.write(`class-twins.mjs: ${String(e?.message ?? e).slice(0, 400)}\n`)
      process.exitCode = 2
    }
  }
}
