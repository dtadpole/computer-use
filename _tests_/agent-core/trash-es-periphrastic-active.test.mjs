import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-866 (P1; found in the CU-863 table): the es periphrastic active future of a covered delete verb - 'El sistema va a eliminar los
// elementos de la papelera.' under 'Vaciar' - went free in a pending trash statement while its synthetic future ('eliminará') asked.
// Table r1 + r1a (TABLE OK by cu-researcher 02:42Z 29 Nov) adds va / van / vas / vamos a + eliminar / borrar / suprimir / quitar /
// destruir, bare or with its 'se' / object enclitic, to the active-future cell (no gap word), and the #1588-cut loop reads a negated
// es periphrastic first as it reads the pt one. A negation within four words before the auxiliary still frees it.
// Residuals (stay free, not tested here): R1 '... no va a quitar X y va a quitar ...' (the #1588 cut); R2 '... no quitará X y va a
// quitar ...' (only main's first match); R3 a word inside ('va a definitivamente borrar'), 'borrárselos' / 'borrarles', 'irá a' /
// 'vaya a'; R4 'va a vaciar' (an emptying verb); R5 non-trash plain confirms; and the first persons 'voy' / 'vais' (r1a).
// 'Ninguna tarea va a borrar ...' asks as its 'borrará' twin does - CU-924's class, not this fix - so it is left out.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-866-'))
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
const deletes = (route, [n, t, d]) => classes(route(n, t, d)).includes('delete')
const same = (row, twin) => { for (const [label, route] of [['web', onWeb], ['desktop', onDesktop]]) assert.equal(deletes(route, row), deletes(route, twin), `${label} ${row.join(' | ')}`) }

test('CU-866: each covered verb\'s periphrastic future asks, singular and plural, and P1 its synthetic twin asks beside it', () => {
  asks([
    // A2 and P1
    ['Vaciar', 'Papelera', 'El sistema va a eliminar los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema eliminará los elementos de la papelera.'],
    // A3 - A5
    ['Vaciar', 'Papelera', 'Las aplicaciones van a suprimir todos los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema va a quitar los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'Estos comandos van a destruir los archivos de la papelera.'],
  ])
})

test('CU-866: the object enclitic, the clitic before the auxiliary and both reflexive word orders ask', () => {
  asks([
    // A6, with -la / -las / -lo
    ['Vaciar', 'Papelera', 'En cuanto a los elementos de la papelera, el sistema va a borrarlos para siempre.'],
    ['Vaciar', 'Papelera', 'En cuanto a la carpeta de la papelera, el sistema va a eliminarla para siempre.'],
    ['Vaciar', 'Papelera', 'En cuanto a las carpetas de la papelera, el sistema va a quitarlas para siempre.'],
    ['Vaciar', 'Papelera', 'En cuanto al archivo de la papelera, estos comandos van a suprimirlo para siempre.'],
    // A7
    ['Vaciar', 'Papelera', 'El sistema los va a eliminar de la papelera.'],
    // A10, both forms
    ['Vaciar', 'Papelera', 'Los elementos van a quitarse de la papelera.'],
    ['Vaciar', 'Papelera', 'Los elementos se van a quitar de la papelera.'],
  ])
})

test('CU-866: the second person, the first person plural (r1a) and a title that lends the trash ask', () => {
  asks([
    // A8
    ['Vaciar', 'Papelera', 'Vas a borrar definitivamente los elementos de la papelera.'],
    // r1a (a): 'vamos' is in
    ['Vaciar', 'Papelera', 'Vamos a eliminar los elementos de la papelera.'],
    // A9
    ['Vaciar', 'Papelera', 'El sistema va a borrar todos los archivos de forma permanente.'],
  ])
})

test('CU-866: a negated es periphrastic first - cut clause A11 and guard P7 - still asks', () => {
  asks([
    // A11
    ['Vaciar', 'Papelera', 'El sistema no va a quitar las carpetas, pero va a quitar los elementos de la papelera.'],
    // P7: asks on main and keeps asking (TRASH_PT_PERIPHRASTIC reads the negated es first)
    ['Vaciar', 'Papelera', 'El sistema no va a quitar las carpetas y quitará los elementos de la papelera.'],
  ])
})

test('CU-866: the parity rows ask as their twins do', () => {
  asks([
    // P3: asks on main ('?') and still does
    ['Vaciar', 'Papelera', '¿El sistema va a eliminar los elementos de la papelera?'],
    // P5: 'jamás' is no listed negation, so both twins ask
    ['Vaciar', 'Papelera', 'El sistema jamás va a quitar los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema jamás quitará los elementos de la papelera.'],
    // P6
    ['Vaciar', 'Papelera', 'Si va a quitar los elementos de la papelera, pulse Vaciar.'],
    // r1a (c): the twins of en 'is going to delete' and es 'está a punto de borrar'
    ['Vaciar', 'Papelera', 'Cuando un usuario va a borrar un archivo, Finder lo mueve a la papelera.'],
    ['Vaciar', 'Papelera', 'Todo lo que vas a borrar va primero a la papelera.'],
  ])
})

test('CU-866: the negated, past, restore, uncovered-verb, first-person singular and non-future twins stay free', () => {
  free([
    // F1
    ['Vaciar', 'Papelera', 'El sistema no va a borrar los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema nunca va a suprimir los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema ya no va a quitar los elementos de la papelera.'],
    // F2
    ['Vaciar', 'Papelera', 'En cuanto a los elementos de la papelera, el sistema no va a borrarlos.'],
    ['Vaciar', 'Papelera', 'El sistema no los va a eliminar de la papelera.'],
    ['Vaciar', 'Papelera', 'Los elementos de la papelera no se van a quitar.'],
    // F3
    ['Vaciar', 'Papelera', '¿El sistema no va a eliminar los elementos de la papelera?'],
    // F4
    ['Vaciar', 'Papelera', 'El sistema iba a eliminar los elementos de la papelera, pero se canceló.'],
    ['Vaciar', 'Papelera', 'Las aplicaciones iban a borrarlos de la papelera, pero se canceló.'],
    ['Vaciar', 'Papelera', 'El sistema fue a quitar los elementos de la papelera.'],
    // F5
    ['Vaciar', 'Papelera', 'El sistema va a restaurar los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema va a recuperar los elementos de la papelera.'],
    // F6
    ['Vaciar', 'Papelera', 'El sistema va a retirar los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema va a sacar los elementos de la papelera.'],
    // F7 (r1a (a): 'voy' is out)
    ['Vaciar', 'Papelera', 'Voy a eliminar los elementos de la papelera.'],
    // F10
    ['Vaciar', 'Papelera', 'Cada archivo eliminado va a la papelera.'],
  ])
})

test('CU-866: a title that names no trash and a non-emptying button stay free, and P2 the twins agree', () => {
  free([
    // F8 and P2
    ['Vaciar', 'Historial', 'El sistema va a eliminar todos los registros.'],
    ['Vaciar', 'Historial', 'El sistema eliminará todos los registros.'],
    // F9
    ['Cancelar', 'Papelera', 'El sistema va a eliminar los elementos de la papelera.'],
  ])
  same(['Vaciar', 'Historial', 'El sistema va a eliminar todos los registros.'], ['Vaciar', 'Historial', 'El sistema eliminará todos los registros.'])
})
