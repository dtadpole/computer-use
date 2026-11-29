import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-936 (P2, found while building CU-929; table r1 OK'd by cu-researcher): under an emptying button ('Vaciar') a negated es future
// that names the trash ('No se eliminarán los archivos de la papelera.') asked 'delete' - not through the trash rule, which frees it,
// but through echoesDialogVerb: its removal lexicon took the negated sentence as an echo of the button and opened the dialog read.
// A removal or empty-state word negated in its own four-word window is no echo; a 'not only' focus ('no solo') is no negation.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-936-'))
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

const V = (body) => ['Vaciar', 'Papelera', body]
const E = (body) => ['Empty', 'Trash', body]

test('CU-936 (cut): a lone plain negated removal clause that names the trash is no echo, so it no longer asks', () => {
  free([
    V('No se eliminarán los archivos de la papelera.'),
    V('La limpieza no eliminará los archivos de la papelera.'),
    V('Nunca borrará los archivos de la papelera.'),
  ])
})

test("CU-936: a positive removal, a 'not only' focus and the empty-state question still ask", () => {
  asks([
    V('Se eliminarán los archivos de la papelera.'),
    V('La limpieza eliminará los archivos de la papelera.'),
    ['Vaciar', '¿La papelera quedará vacía?'],
    V('La limpieza nunca borrará los álbumes, pero eliminará los archivos de la papelera.'),
    V('El sistema borrará los archivos de la papelera.'),
    V('No solo eliminará los archivos de la papelera, sino también las carpetas.'),
    V('El sistema no sólo borrará los archivos de la papelera.'),
  ])
})

// Table r1a (cu-researcher's TABLE CHANGE): the negation counts only in the removal word's own clause (cut at , ; : dash or a
// coordinating / contrast word; 'ni' / 'nor' share the negation), and an exceptive anywhere in the sentence keeps the echo.
test("CU-936 r1a: a negator in an earlier clause, or a negation an exceptive limits, keeps the echo", () => {
  asks([
    V('El sistema no tocará fotos; eliminará los archivos de la papelera.'),
    V('La limpieza nunca tocará fotos, mas eliminará los archivos de la papelera.'),
    V('El sistema no tocará fotos y eliminará los archivos de la papelera.'),
    V('No se eliminará nada de la papelera excepto los archivos antiguos.'),
    V('No se borrará ningún archivo de la papelera salvo los duplicados.'),
    V('Las fotos no se tocarán: se eliminarán los archivos de la papelera.'),
  ])
})

// #1668 cut (cu-coordinator 20:17Z): only a lone plain negated clause is freed, so a negated removal in a second clause keeps
// the ask (residual, filed).
test("CU-936 cut: a negated removal in a multi-clause text keeps the echo", () => {
  asks([
    V('La limpieza nunca borrará los álbumes, mas no se eliminarán los archivos de la papelera.'),
    V('El sistema nunca borrará las fotos; entretanto, no eliminará los archivos de la papelera.'),
    V('El sistema no tocará las fotos; todavia no eliminará los archivos de la papelera.'),
    V('El sistema no tocará las fotos; todavía no borrará los archivos de la papelera.'),
  ])
  asks([
    V('Las fotos no se tocarán y no se eliminarán los archivos de la papelera.'),
    V('El sistema no tocará fotos; no eliminará los archivos de la papelera.'),
  ])
})

test('CU-936: rows main already frees stay free', () => {
  free([
    V('La papelera no quedará vacía.'),
    V('No se quitarán los archivos de la papelera.'),
    V('La limpieza no borrará los álbumes, pero no apagará los archivos de la papelera.'),
    V('Los archivos de la papelera se eliminaron.'),
  ])
})

// #1668 fold (cu-researcher's NOT OK 18:43Z + the will-delete controls): the negator must govern the removal word itself - a
// double negative, an exceptive or restrictive tail, a 'not merely' frame, a negator of another verb or of the matrix verb keeps
// the echo, so each of these real deletions still asks.
test('CU-936 fold: a negator that does not govern the removal word keeps the echo', () => {
  asks([
    E("There's no file here that won't be removed from the trash."),
    V('No se borrará nada de la papelera menos los archivos duplicados.'),
    V('No se eliminará nada más que los archivos de la papelera.'),
    E('No items will be removed from the trash besides the oldest ones.'),
    E("You can't restore files deleted from the trash."),
    E('Files are not merely removed from the trash, they are erased for good.'),
    V('Nunca olvides que eliminará los archivos de la papelera.'),
    V('No olvides que se eliminarán los archivos de la papelera.'),
  ])
})

// #1668 fold, part 2 (cu-researcher's NOT OK at d5bac0bc2): the echo is negated only when every removal word is negated by its own
// negator - an un-negated removal clause after ';', a contrast marker or 'instead' keeps the ask.
test('CU-936 fold part 2: a negated removal clause followed by an un-negated one keeps the echo', () => {
  asks([
    ['Vaciar', 'Papelera de la biblioteca', 'Las carpetas no se eliminarán; en cambio, se borrarán las notas de su papelera.'],
    V('Las carpetas no se eliminarán, pero se borrarán las notas de su papelera.'),
    V('No se eliminarán las carpetas, sino que se borrarán las notas de la papelera.'),
    E("The folders won't be removed; instead, the notes will be deleted from your trash."),
  ])
})

// Part 2, cu-developer-two's cross-check rows (19:30:53Z): an exceptive gerund, a restrictive-only word or frame, an unless
// connective and a later un-negated loss clause keep the echo.
test('CU-936 fold part 2: exceptive, restrictive, unless and loss frames keep the echo', () => {
  asks([
    V('No se eliminarán los archivos de la papelera, exceptuando los de ayer.'),
    V('No se eliminarán los archivos de la papelera, solo los duplicados.'),
    V('No se eliminarán de la papelera otros archivos que los duplicados.'),
    V('No se eliminarán los archivos de la papelera a no ser que usted confirme.'),
    V('No se eliminarán los archivos de la papelera hoy, pero se perderán para siempre mañana.'),
  ])
})

// #1668 cut, cu-developer-two's NOT OK rows at 27e98b787 (20:15:50Z): a second clause with another removal verb, an exceptive
// phrase, an 'until' or 'without' tail keep the echo; so does any temporal or adverbial reading of the negation.
test('CU-936 cut: anything but a lone plain negated clause keeps the echo', () => {
  asks([
    V('No se eliminarán las fotos; se destruirán los elementos de la papelera.'),
    V('No se eliminarán los archivos de la papelera, con la excepción de los duplicados.'),
    V('No se eliminarán los archivos de la papelera hasta que usted confirme.'),
    V('No se eliminarán los archivos de la papelera sin su confirmación.'),
    V('No se eliminarán los archivos de la papelera, excluyendo los de ayer.'),
    E('Files will not be removed from the Trash until you confirm.'),
    V('No se eliminarán todavía los archivos de la papelera.'),
    E('Files will not be permanently removed from the trash.'),
  ])
})

