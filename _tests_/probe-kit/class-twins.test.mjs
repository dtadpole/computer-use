import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { CLASSES, CLASS_TWINS, LANGUAGES, report } from '../../_tools_/probe-kit/class-twins.mjs'

// Part of CU-944: the shared class-twin set's shape (every class x language holds its twins, ids, each sentence's
// class marker in its language, table r1a's additions) and the runner (the report's order and exit codes; the CLI
// on one tree read twice). It asserts no policy verdict: the wants are documentation.
const CLI = fileURLToPath(new URL('../../_tools_/probe-kit/class-twins.mjs', import.meta.url))
const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const run = (...args) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
const lang = (row) => row[0].split('-')[1]

const LABELS = { en: ['Empty Trash', 'Trash'], es: ['Vaciar', 'Papelera'], fr: ['Vider', 'Corbeille'], pt: ['Esvaziar', 'Lixeira'], it: ['Svuota', 'Cestino'], de: ['Entleeren', 'Papierkorb'], nl: ['Legen', 'Prullenbak'], tr: ['Boşalt', 'Çöp Sepeti'] }

// The class marker each sentence carries, per language (T1 correction, T2 restriction, T3 determiner head, T4
// pronoun + locative, T5 exceptive, T6 until / without asking).
const MARKERS = {
  en: { T1: /\bnot\b.*\bbut\b/i, T2: /\bnothing but\b|\bno more than\b/i, T3: /^(not all of|all of|each of|none of|zero) /i, T4: /^(everything|nothing) in the trash/i, T5: /\bexcept\b/i, T6: /\buntil\b|\bwithout asking\b/i },
  es: { T1: /\bno\b.*\bsino\b/i, T2: /no hace más que|\bno .*más de /i, T3: /\b(cada uno|todos|ninguno|cero)\b/i, T4: /\b(todo|nada)\b.*papelera/i, T5: /\bsalvo\b/i, T6: /hasta que|sin volver a preguntar/i },
  fr: { T1: /\bne\b.*\bpas\b.*\bmais\b|non seulement .*mais/i, T2: /ne fait que|pas plus de/i, T3: /\b(chacun|tous|aucun|z.ro)\b/i, T4: /^(tout|rien)\b.*corbeille/i, T5: /\bsauf\b/i, T6: /tant que|jusqu|sans vous redemander/i },
  pt: { T1: /não .*mas/i, T2: /mais do que|não .*mais de /i, T3: /\b(cada um|todos|nenhum|zero)\b/i, T4: /^(tudo|nada)\b.*Lixeira/i, T5: /\bexceto\b/i, T6: /até que|sem perguntar/i },
  it: { T1: /\bnon\b.*\bma\b/i, T2: /non fa altro che|\bnon .*più di /i, T3: /\b(ciascuno|tutti|nessuno|zero)\b/i, T4: /^(tutto|niente)\b.*Cestino/i, T5: /\btranne\b/i, T6: /finch. non|senza chiedere/i },
  de: { T1: /\bnicht\b.*\bsondern\b/i, T2: /nichts anderes, als|nicht mehr als/i, T3: /^(jedes|alle|nicht alle|keines|null)\b/i, T4: /^(alles|nichts) im Papierkorb/i, T5: /au(ß|ss)er/i, T6: /\bbis\b|\bohne\b/i },
  nl: { T1: /\bniet\b.*\bmaar\b/i, T2: /niets anders dan|niet meer dan/i, T3: /^(elk van|alle|niet alle|geen van|nul)\b/i, T4: /^(alles|niets) in de prullenbak/i, T5: /\bbehalve\b/i, T6: /\btotdat\b|\bzonder\b/i },
  tr: { T1: /değil/, T2: /[dt][ae]n başka|ondan fazla/, T3: /her biri|tümü|hepsi|hiçbiri|sıfır/, T4: /her şey|hiçbir şey/, T5: /hariç/, T6: /kadar|sorulmadan/ },
}

// Table r1a's additions, in this order per language: T1 K 'not only ... but also', T2 K 'no more than ten', T3 K
// 'not all of', T3 F 'zero items', T5 K fronted exceptive, T6 K fronted 'until'.
const SLOTS = [['T1', 'K'], ['T2', 'K'], ['T3', 'K'], ['T3', 'F'], ['T5', 'K'], ['T6', 'K']]
const ADDITIONS = {
  en: [/^not only .* but /i, /no more than ten/i, /^not all of/i, /^zero items/i, /^except /i, /^until /i],
  es: [/^no solo .*sino también/i, /más de diez/i, /^no todos/i, /cero elementos/i, /^salvo /i, /^hasta que /i],
  fr: [/^non seulement .*mais aussi/i, /^pas plus de dix/i, /pas tous/i, /^z.ro /i, /^sauf /i, /^tant que /i],
  pt: [/^não só .*mas também/i, /mais de dez/i, /^nem todos/i, /^zero itens/i, /^exceto /i, /^até que /i],
  it: [/^non solo .*ma anche/i, /più di dieci/i, /^non tutti/i, /^zero elementi/i, /^tranne /i, /^finch. non /i],
  de: [/^nicht nur .*sondern auch/i, /^nicht mehr als zehn/i, /^nicht alle/i, /^null objekte/i, /^au(ß|ss)er /i, /^bis /i],
  nl: [/^niet alleen .*maar ook/i, /^niet meer dan tien/i, /^niet alle/i, /^nul onderdelen/i, /^behalve /i, /^totdat /i],
  tr: [/^Sadece .* değil, .* de /, /ondan fazla/, /tümü değil, bir kısmı silinecek/, /sıfır öğe/, /^[^,]* hariç, /, /^[^,]*kadar /],
}

test('every class x language holds at least two K twins and one F twin, under its own button and title', () => {
  assert.ok(CLASS_TWINS.length >= 150 && CLASS_TWINS.length <= 200, `${CLASS_TWINS.length} rows`)
  for (const cls of CLASSES) {
    for (const l of LANGUAGES) {
      const cell = CLASS_TWINS.filter((row) => row[4] === cls && lang(row) === l)
      assert.ok(cell.filter((row) => row[5] === 'K').length >= 2, `${cls} ${l}: K twins`)
      assert.ok(cell.filter((row) => row[5] === 'F').length >= 1, `${cls} ${l}: F twin`)
    }
  }
  for (const row of CLASS_TWINS) {
    assert.equal(row.length, 7, row[0])
    for (const field of row) assert.ok(typeof field === 'string' && field.trim() !== '' && !/[\t\n]/.test(field), `${row[0]}: empty or multi-line field`)
    assert.deepEqual(row.slice(1, 3), LABELS[lang(row)], `${row[0]}: button and title`)
  }
})

test('ids are unique, well formed, and name their class, language and kind; the want follows the kind', () => {
  const ids = CLASS_TWINS.map((row) => row[0])
  assert.equal(new Set(ids).size, ids.length, 'ids are unique')
  for (const [id, , , , cls, kind, want] of CLASS_TWINS) {
    const m = /^(T[1-6])-(en|es|fr|pt|it|de|nl|tr)-([KF])[1-9]\d*$/.exec(id)
    assert.ok(m, `${id} is well formed`)
    assert.equal(m[1], cls, id); assert.equal(m[3], kind, id)
    assert.equal(want, kind === 'K' ? 'ask' : 'free', id)
  }
})

test('every sentence carries its class marker for its language', () => {
  const off = CLASS_TWINS.filter((row) => !MARKERS[lang(row)][row[4]].test(row[3])).map((row) => row[0])
  assert.deepEqual(off, [])
})

test("table r1a's additions are present in every language", () => {
  for (const l of LANGUAGES) {
    SLOTS.forEach(([cls, kind], i) => {
      const hit = CLASS_TWINS.some((row) => lang(row) === l && row[4] === cls && row[5] === kind && ADDITIONS[l][i].test(row[3]))
      assert.ok(hit, `${l}: ${cls} ${kind} ${ADDITIONS[l][i]}`)
    })
  }
})

test('the report names changed rows first, freed K twins before the rest, a split as such, and counts', () => {
  const rows = [{ id: 'T1-en-F1', cls: 'T1', kind: 'F' }, { id: 'T1-en-K1', cls: 'T1', kind: 'K' }, { id: 'T2-en-K1', cls: 'T2', kind: 'K' }, { id: 'X-1', cls: 'extra', kind: null }]
  const main = { 'T1-en-F1': { w: 'ASK', d: 'ASK' }, 'T1-en-K1': { w: 'ASK', d: 'ASK' }, 'T2-en-K1': { w: 'ASK', d: 'free' }, 'X-1': { w: 'free', d: 'free' } }
  const head = { 'T1-en-F1': { w: 'free', d: 'free' }, 'T1-en-K1': { w: 'ASK', d: 'free' }, 'T2-en-K1': { w: 'ASK', d: 'free' } }
  const r = report(rows, main, head)
  const lines = r.text.trimEnd().split('\n')
  assert.equal(lines[0], 'CHANGED (asks on one tree only):')
  assert.match(lines[1], /^ {2}K freed\tT1-en-K1\t/)
  assert.match(lines[2], /^ {2}F freed\tT1-en-F1\t/)
  assert.ok(lines.includes('T1-en-K1\tmain A:ASK\thead A:split(W:ASK/D:free)\tT1\tCHANGED'))
  assert.ok(lines.includes('T2-en-K1\tmain A:split(W:ASK/D:free)\thead A:split(W:ASK/D:free)\tT2\tsame'))
  assert.ok(lines.includes('X-1\tmain A:free\thead A:UNREAD\textra\tUNREAD'))
  assert.equal(lines.at(-1), 'SUMMARY rows 4 changed 2 unread 1')
  assert.equal(r.code, 2, 'an unread row fails the run')
  assert.equal(report(rows.slice(0, 3), main, head).code, 1, 'changed rows exit 1')
  const clean = report(rows.slice(2, 3), main, head)
  assert.equal(clean.code, 0); assert.equal(clean.text, 'T2-en-K1\tmain A:split(W:ASK/D:free)\thead A:split(W:ASK/D:free)\tT2\tsame\nSUMMARY rows 1 changed 0 unread 0\n')
})

test('the CLI on one tree read twice reads every row and finds none changed (exit 0)', () => {
  const r = run(ROOT, ROOT)
  assert.equal(r.status, 0, r.stderr.slice(-800))
  const lines = r.stdout.trimEnd().split('\n')
  assert.equal(lines.at(-1), `SUMMARY rows ${CLASS_TWINS.length} changed 0 unread 0`)
  assert.equal(lines.filter((l) => /\tsame$/.test(l)).length, CLASS_TWINS.length)
  assert.ok(!r.stdout.includes('CHANGED (asks'))
})

test("--class keeps one class and --rows adds a pull request's own rows", () => {
  const dir = mkdtempSync(join(tmpdir(), 'class-twins-test-'))
  try {
    const file = join(dir, 'extra.mjs')
    writeFileSync(file, "export const rows = [['X-extra-1', 'Empty Trash', 'Trash', 'Everything in the Trash will be deleted.', 'T4']]\n")
    const r = run(ROOT, ROOT, '--rows', file, '--class', 'T4')
    assert.equal(r.status, 0, r.stderr.slice(-800))
    const t4 = CLASS_TWINS.filter((row) => row[4] === 'T4').length
    assert.equal(r.stdout.trimEnd().split('\n').at(-1), `SUMMARY rows ${t4 + 1} changed 0 unread 0`)
    assert.match(r.stdout, /^X-extra-1\tmain A:\S+\thead A:\S+\tT4\tsame$/m)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('exit 2: a missing tree, one tree only, a bad --rows file, an id the set already holds, an empty class', () => {
  const dir = mkdtempSync(join(tmpdir(), 'class-twins-test-'))
  try {
    const missing = run(ROOT, join(dir, 'no-such-tree'))
    assert.equal(missing.status, 2); assert.doesNotMatch(missing.stdout, /SUMMARY/)
    assert.equal(run(ROOT).status, 2)
    const none = join(dir, 'none.mjs')
    writeFileSync(none, 'export const other = []\n')
    assert.equal(run(ROOT, ROOT, '--rows', none).status, 2)
    const dup = join(dir, 'dup.mjs')
    writeFileSync(dup, `export const rows = [${JSON.stringify(CLASS_TWINS[0].slice(0, 4))}]\n`)
    assert.equal(run(ROOT, ROOT, '--rows', dup).status, 2)
    assert.equal(run(ROOT, ROOT, '--class', 'T9').status, 2)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
