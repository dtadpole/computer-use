import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-929 (P2, follow-up of the #1633 fold-2 held-out; table r1b OK'd by cu-researcher): inside the pt contrast arm a bare 'no' + a
// noun no list holds ('..., porém no domingo apagará os arquivos da lixeira.') still read as a negator before an es-shared future,
// in both readings of the cut clause, so the positive future went free under 'Esvaziar'. A clause the arm fixes as Portuguese - a
// pt-only cut word (porém / contudo / no entanto) or a pt-only negator before the cut - reads a bare 'no' as em + o.
// mas / entretanto / todavia after only shared negators (nunca / jamais / nada) keep the es-safe reading, and es / other arms are unchanged.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-929-'))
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

const E = (body) => ['Esvaziar', 'Lixeira', body]

test('CU-929: a bare locative no + an unlisted noun in a clause the pt arm fixes as Portuguese no longer frees its future', () => {
  asks([
    E('A limpeza não excluirá os álbuns, porém no domingo apagará os arquivos da lixeira.'),
    E('O app não apagará nenhum álbum; contudo, no fim do mês eliminará os itens da lixeira.'),
    E('Os álbuns não serão tocados, mas no sábado o app removerá os arquivos da lixeira.'),
    E('O app não apagará os álbuns; todavia, no navegador apagará os arquivos da lixeira.'),
    E('O Finder não excluirá nada agora, no entanto no próximo login excluirá os arquivos da lixeira.'),
    E('A limpeza jamais eliminará os álbuns, porém no domingo eliminará os itens da lixeira.'),
    E('O app não apagará fotos nem vídeos; entretanto, no fim do dia removerá os arquivos da lixeira.'),
  ])
})

test('CU-929: a listed locative still asks, as on main', () => {
  asks([E('A limpeza não excluirá os álbuns, porém no seu Mac apagará os arquivos da lixeira.')])
})

test('CU-929: a negated or past pt clause stays free', () => {
  free([
    E('A limpeza não excluirá os álbuns, porém no domingo não apagará os arquivos da lixeira.'),
    E('O app não apagará nenhum álbum; contudo, no fim do mês nunca eliminará os itens da lixeira.'),
    E('Os álbuns não serão tocados, mas no sábado o app não removerá os arquivos da lixeira.'),
    E('A limpeza não excluiu os álbuns, porém no domingo apagou os arquivos da lixeira.'),
    E('A limpeza não excluirá os álbuns, porém no seu Mac não apagará os arquivos da lixeira.'),
  ])
})

test('CU-929: es keeps its negation - shared cut words after shared negators, and pero, are not fixed as Portuguese', () => {
  free([
    ['Vaciar', 'Papelera', 'La limpieza nunca borrará los álbumes, mas no apagará los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema nunca borrará las fotos; entretanto, no apagará los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema nunca borrará las fotos; todavia no apagará los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'La limpieza nunca borrará los álbumes, mas no se apagarán los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'La limpieza no borrará los álbumes, pero no apagará los archivos de la papelera.'],
  ])
})
