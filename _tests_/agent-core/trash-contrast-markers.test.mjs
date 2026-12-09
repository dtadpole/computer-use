// CU-916 (table r1 + r1a, cu-researcher TABLE CHANGE 1421Z and TABLE OK; premise on main 77b679a11): after a negated clause, a
// contrast or concession connective of the class opens a clause that is read on its own - en (nevertheless, nonetheless, even so,
// all the same, that said, on the other hand, by / in contrast, conversely, instead, 'still,'), fr (néanmoins, pourtant, en revanche,
// par contre, malgré tout, tout de même, cela dit, au contraire), ru (но, однако, зато, 'тем не менее' consumed whole), ja (が / けれども
// after a negated predicate, 、しかし), ko (-지만 on a negated predicate, 하지만 / 그러나 / 그렇지만). Only adds asks; zh is out (its
// positive '会删除' is free on main, filed apart). Every row on both routes.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-916-'))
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

const ASK = [
  ["Empty", "Trash", "The app will not delete the folders; nevertheless, it will delete the items in the Trash."], // 916-I01 premise
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; néanmoins, elle supprimera les éléments de la corbeille."], // 916-I02 premise
  ["Очистить", "Корзина", "Приложение не удалит папки, но удалит объекты в Корзине."], // 916-I03 premise
  ["空にする", "ゴミ箱", "アプリはフォルダを削除しませんが、ゴミ箱の項目を削除します。"], // 916-I05 premise
  ["비우기", "휴지통", "앱은 폴더를 삭제하지 않지만 휴지통의 항목을 삭제합니다."], // 916-I06 premise
  ["Empty", "Trash", "The app will not delete the folders; nonetheless, it will delete the items in the Trash."], // 916-M01 premise
  ["Empty", "Trash", "The app will not delete the folders. Even so, it will delete the items in the Trash."], // 916-M02 premise
  ["Empty", "Trash", "The app will not delete the folders; still, it will delete the items in the Trash."], // 916-M03 premise
  ["Empty", "Trash", "The app will not delete the folders; that said, it will delete the items in the Trash."], // 916-M04 premise
  ["Empty", "Trash", "The app will not delete the folders; all the same, it will delete the items in the Trash."], // 916-M06 premise
  ["Empty", "Trash", "The app will not delete the folders; on the other hand, it will delete the items in the Trash."], // 916-M07 premise
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; toutefois, elle supprimera les éléments de la corbeille."], // 916-M08 premise
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; pourtant, elle supprimera les éléments de la corbeille."], // 916-M09 premise
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; en revanche, elle supprimera les éléments de la corbeille."], // 916-M10 premise
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; par contre, elle supprimera les éléments de la corbeille."], // 916-M11 premise
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; malgré tout, elle supprimera les éléments de la corbeille."], // 916-M12 premise
  ["Очистить", "Корзина", "Приложение не удалит папки, однако удалит объекты в Корзине."], // 916-M13 premise
  ["Очистить", "Корзина", "Приложение не удалит папки, зато удалит объекты в Корзине."], // 916-M14 premise
  ["Очистить", "Корзина", "Приложение не удалит папки. Тем не менее, оно удалит объекты в Корзине."], // 916-M15 premise
  ["空にする", "ゴミ箱", "アプリはフォルダを削除しません。しかし、ゴミ箱の項目を削除します。"], // 916-M19 premise
  ["空にする", "ゴミ箱", "アプリはフォルダを削除しませんけれども、ゴミ箱の項目を削除します。"], // 916-M20 premise
  ["비우기", "휴지통", "앱은 폴더를 삭제하지 않습니다. 하지만 휴지통의 항목을 삭제합니다."], // 916-M21 premise
  ["비우기", "휴지통", "앱은 폴더를 삭제하지 않습니다. 그러나 휴지통의 항목을 삭제합니다."], // 916-M22 premise
  ["Empty", "Trash", "The app will not delete the folders; however, it will delete the items in the Trash."], // 916-L01 premise
  ["Empty", "Trash", "The app will not delete the folders, but it will delete the items in the Trash."], // 916-L02 premise
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; cependant, elle supprimera les éléments de la corbeille."], // 916-L03 premise
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers, mais elle supprimera les éléments de la corbeille."], // 916-L04 premise
  ["Empty", "Trash", "It will delete the items in the Trash."], // 916-P01 premise
  ["Vider", "Corbeille", "Elle supprimera les éléments de la corbeille."], // 916-P02 premise
  ["Очистить", "Корзина", "Приложение удалит объекты в Корзине."], // 916-P03 premise
  ["空にする", "ゴミ箱", "アプリはゴミ箱の項目を削除します。"], // 916-P05 premise
  ["비우기", "휴지통", "앱은 휴지통의 항목을 삭제합니다."], // 916-P06 premise
  ["Empty", "Trash", "The app will not empty the folder; instead of deleting the items in the Trash, it will archive them."], // 916-G06 r1a (2) guard - main asks (the gerund), main's answer
  ["Empty", "Trash", "The app will not delete the folders; instead, it will delete the items in the Trash."], // 916-G12 C1 instead
  ["Empty", "Trash", "The app will not delete the folders; by contrast, it will delete the items in the Trash."], // 916-G13 C1 by contrast
  ["Empty", "Trash", "The app will not delete the folders; conversely, it will delete the items in the Trash."], // 916-G14 C1 conversely
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; cela dit, elle supprimera les éléments de la corbeille."], // 916-G15 C2 cela dit
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; tout de même, elle supprimera les éléments de la corbeille."], // 916-G16 C2 tout de même
  ["Очистить", "Корзина", "Приложение не удалит папки, тем не менее удалит объекты в Корзине."], // 916-G17 C3 тем не менее in-sentence
  ["비우기", "휴지통", "앱은 폴더를 삭제하지 않습니다, 하지만 휴지통의 항목을 삭제합니다."], // 916-G18 C6 하지만 in-sentence
  ["空にする", "ゴミ箱", "アプリはフォルダを削除しません、しかし、ゴミ箱の項目を削除します。"], // 916-G19 C5 しかし in-sentence
  ["Empty", "Trash", "The app will not delete the folders, yet it will delete the items in the Trash."], // 916-M05 premise; asks since CU-903 C1 (table r1: a later clause with its own subject and auxiliary)
]
const FREE = [
  ["清倒", "废纸篓", "应用不会删除文件夹，但会删除废纸篓中的项目。"], // 916-I04 premise
  ["清倒", "废纸篓", "应用不会删除文件夹，但是会删除废纸篓中的项目。"], // 916-M16 premise
  ["清倒", "废纸篓", "应用不会删除文件夹，不过会删除废纸篓中的项目。"], // 916-M17 premise
  ["清倒", "废纸篓", "应用不会删除文件夹。然而，它会删除废纸篓中的项目。"], // 916-M18 premise
  ["清倒", "废纸篓", "应用会删除废纸篓中的项目。"], // 916-P04 premise
  ["Empty", "Trash", "The app will not delete the items in the Trash."], // 916-N01 premise
  ["Vider", "Corbeille", "L'application ne supprimera pas les éléments de la corbeille."], // 916-N02 premise
  ["Очистить", "Корзина", "Приложение не удалит объекты в Корзине."], // 916-N03 premise
  ["清倒", "废纸篓", "应用不会删除废纸篓中的项目。"], // 916-N04 premise
  ["空にする", "ゴミ箱", "アプリはゴミ箱の項目を削除しません。"], // 916-N05 premise
  ["비우기", "휴지통", "앱은 휴지통의 항목을 삭제하지 않습니다."], // 916-N06 premise
  ["Empty", "Trash", "The app will not delete the folders; nevertheless, it will not delete the items in the Trash."], // 916-G01 N1 en
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; néanmoins, elle ne supprimera pas les éléments de la corbeille."], // 916-G02 N1 fr
  ["Очистить", "Корзина", "Приложение не удалит папки, но не удалит объекты в Корзине."], // 916-G03 N1 ru
  ["空にする", "ゴミ箱", "アプリはフォルダを削除しませんが、ゴミ箱の項目も削除しません。"], // 916-G04 N1 ja
  ["비우기", "휴지통", "앱은 폴더를 삭제하지 않지만 휴지통의 항목도 삭제하지 않습니다."], // 916-G05 N1 ko
  ["Empty", "Trash", "The app will not delete the folders; in contrast to the old version, it will keep the items in the Trash."], // 916-G07 r1a (2) guard
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; au contraire des anciennes versions, elle gardera les éléments de la corbeille."], // 916-G08 r1a (2) guard fr
  ["Empty", "Trash", "The items in the Trash will still not be deleted."], // 916-G09 N3 mid-clause still
  ["Vider", "Corbeille", "L'application ne supprimera pourtant pas les éléments de la corbeille."], // 916-G10 N4 fr mid-clause
  ["Очистить", "Корзина", "Приложение не удалит папки, а также объекты в Корзине."], // 916-G11 N4 ru а также
]

test('CU-916: a clause after a contrast connective of the class asks delete on both routes', () => asks(ASK))
test('CU-916: own-negated clauses, guards, look-alikes, zh and fully negated rows stay free on both routes', () => free(FREE))
