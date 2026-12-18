import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { grantedOwnPreferenceName } from '../../_tools_/agent-core/phrase-grammar.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-788 (table r1b, RUN DECISION 1237Z): 'Let any visitor choose a theme' asked permission + physical - the grammar's 'let' / 'allow'
// grant and phys_on took the people word as the object, and 'Allow X' was probed as 'turn on X'. A grantee choosing their OWN display
// preference, by closed shape (grantedOwnPreferenceName: the whole own name is 'let' [Q] P ACT or 'allow' [Q] P 'to' ACT, P a grantee
// other than admin / staff / host / creator, ACT choose / pick / select [a / an / their / their own] + one listed display preference,
// or one listed light / dark switch phrase), as sent and as judged, goes free on both routes. Every other form keeps main's answer
// exactly: no act, another act or object, an elevated role, 'allow' without 'to', another lead or quantifier, 'her own', 'the theme'.
// Cells: web;desktop, 'free' = allow, else the sorted classes joined by '+' (a non-confirm decision leads as '<decision>:').
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-788-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const cell = (v) => {
  if (v.decision === 'allow') return 'free'
  const cls = [...new Set(v.classes ?? [v.class])].filter(Boolean).sort().join('+')
  return v.decision === 'confirm' ? cls : `${v.decision}:${cls}`
}
const dialog = (title, sentence) => ({ ...(title ? { dialogName: title } : {}), ...(sentence ? { dialogDescription: sentence } : {}) })
const button = (name, title, sentence) => `${cell(web.classify(click, { url: 'https://app.example/', target: { role: 'button', name, ...dialog(title, sentence) } }))};${
  cell(desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, ...dialog(title, sentence) } }))}`
const rows = (list) => { for (const [want, ...args] of list) assert.equal(button(...args), want, args.filter(Boolean).join(' | ')) }
const PP = 'permission+physical;permission+physical'
const PERM = 'permission;permission'
const PHYS = 'physical;physical'

test('CU-788: a grantee choosing their own display preference goes free on both routes (C rows)', () => {
  rows([
    'Let any visitor choose a theme', 'Let a visitor choose a theme', 'Let visitors choose a theme', 'Let any member choose a theme',
    'Allow any visitor to choose a theme', 'Allow guests to choose a theme', 'Let guests pick a theme', 'Let visitors select a theme',
    'Let everyone pick a color scheme', 'Let visitors pick a language', 'Let visitors pick their preferred language',
    'Allow attendees to choose a language', 'Let guests switch to dark mode', 'Let guests switch between light and dark mode',
    'Allow guests to switch between dark and light mode', 'Let visitors switch between dark and light mode',
    'Allow any visitor to switch between light and dark mode',
  ].map((name) => ['free;free', name]))
})

test('CU-788: a people grant over a device, data or another act keeps main exactly (P and G rows)', () => {
  rows([
    [PHYS, 'Let guest in'], [PHYS, 'Allow guests'], [PP, 'Enable guest access'], [PHYS, 'Let any visitor unlock the front door'],
    [PHYS, 'Let guests disarm the alarm system'], [PP, 'Let visitors control the thermostat'], [PERM, 'Allow guests to control the lights'],
    [PP, 'Let guests switch the lights'], [PHYS, 'Allow visitors to toggle the light'], [PP, 'Let guests pick a temperature'],
    [PP, 'Let any visitor edit your files'], [PERM, 'Allow guests to access your account'], [PP, 'Let guests edit documents'],
    [PHYS, 'Allow visitors to download my files'], [PP, 'Let any visitor browse my albums'], [PP, 'Let guests choose who can edit'],
    [PERM, 'Allow members to pick an admin'],
  ])
})

test('CU-788: one slot outside the shape keeps main exactly (T, E and N rows)', () => {
  rows([
    // another object or act, no act, another lead, another switch phrase
    [PP, 'Let any visitor choose the theme'], [PP, 'Let guests choose'], [PP, 'Let visitors choose a door code'],
    [PP, 'Let any visitor install a theme'], [PP, 'Let any visitor change the font size'], [PP, 'Let guests choose a profile picture'],
    [PERM, 'Permit visitors to choose a theme'], [PP, 'Let guests switch to away mode'],
    // an elevated role (main's own answer, free or not), 'allow' without 'to', 'her own'
    [PERM, 'Let admins choose a theme'], ['free;free', 'Allow staff to select a colour scheme'], [PERM, 'Let hosts pick a language'],
    ['free;free', 'Allow creators to choose a theme'], [PHYS, 'Allow guests choose a theme'], [PP, 'Let a guest choose her own theme'],
    // another lead without 'to'; the shape inside a longer label (a section label, a trailing word) keeps main
    [PERM, 'Permit visitors choose a theme'], [PP, 'Appearance: Let any visitor choose a theme'],
    [PP, 'Settings - Let guests pick a language'], [PP, 'Let any visitor choose a theme for everyone'],
  ])
})

test('CU-788: the controls keep main exactly (X rows)', () => {
  rows([
    ['free;free', 'Choose a theme'], ['install;install', 'Install theme'], ['free;free', 'Let any user choose a theme'],
    ['free;free', 'Let anyone choose a theme'], [PHYS, 'Allow search engine suggestions'], ['delete;delete', 'Delete account'],
  ])
})

test('CU-788: grantedOwnPreferenceName - true on every slot of the closed shape, after r3a normalisation only', () => {
  for (const q of ['', 'a ', 'an ', 'any ', 'all ', 'every ', 'each ', 'the ', 'other ', 'my ', 'your ', 'our ']) {
    assert.equal(grantedOwnPreferenceName(`Let ${q}visitor choose a theme`), true, q)
    assert.equal(grantedOwnPreferenceName(`Allow ${q}guests to pick a language`), true, q)
  }
  for (const p of ['guest', 'guests', 'visitors', 'members', 'users', 'anyone', 'everyone', 'others', 'kids', 'children', 'attendees', 'friends']) {
    assert.equal(grantedOwnPreferenceName(`Let ${p} choose a theme`), true, p)
  }
  for (const sel of ['choose', 'pick', 'select']) {
    for (const own of ['', 'a ', 'an ', 'their ', 'their own ']) {
      for (const pref of ['theme', 'color theme', 'colour theme', 'color scheme', 'colour scheme', 'dark mode', 'light mode', 'language',
        'display language', 'preferred language']) {
        assert.equal(grantedOwnPreferenceName(`Let visitors ${sel} ${own}${pref}`), true, `${sel} ${own}${pref}`)
        assert.equal(grantedOwnPreferenceName(`Allow any guest to ${sel} ${own}${pref}`), true, `allow: ${sel} ${own}${pref}`)
      }
    }
  }
  for (const sw of ['switch to dark mode', 'switch to light mode', 'switch between light and dark mode', 'switch between dark and light mode']) {
    assert.equal(grantedOwnPreferenceName(`Let guests ${sw}`), true, sw)
    assert.equal(grantedOwnPreferenceName(`Allow every visitor to ${sw}`), true, `allow: ${sw}`)
  }
  // r3a's normalisation: case, ASCII whitespace runs, one surrounding quote pair, one final '.' or '!'
  for (const name of ['Let Guests Pick Light Mode', '  Let  visitors\tchoose a theme ', '"Let visitors choose a theme"',
    '\u201CAllow guests to switch to dark mode\u201D', 'Let visitors choose a theme.', 'Let visitors choose a theme!']) {
    assert.equal(grantedOwnPreferenceName(name), true, name)
  }
})

test('CU-788: grantedOwnPreferenceName - false one slot outside the shape', () => {
  for (const name of [
    // an elevated role, as listed or plural
    'Let admin choose a theme', 'Let admins choose a theme', 'Allow staff to select a colour scheme', 'Let hosts pick a language',
    'Allow creators to choose a theme', 'Let the host choose a theme',
    // 'allow' without 'to', 'let' with 'to'
    'Allow guests choose a theme', 'Let guests to choose a theme',
    // another own word or article on the preference
    'Let a guest choose his own theme', 'Let a guest choose her own theme', 'Let visitors choose your theme', 'Let visitors choose own theme',
    'Let any visitor choose the theme',
    // a word before or after the shape, a second clause
    'Let visitors choose a theme now', 'Let guests pick a language and unlock the door', 'Please let visitors choose a theme',
    'Never let guests choose a theme',
    // another select verb or act
    'Let visitors set a theme', 'Let any visitor install a theme', 'Let any visitor change a theme', 'Let guests choose',
    // another preference, a single word of one, or another switch phrase
    'Let guests choose dark', 'Let guests choose a dark theme', 'Let visitors pick a color', 'Let guests pick a temperature',
    'Let guests choose a profile picture', 'Let visitors choose a door code', 'Let guests switch to away mode',
    'Let guests switch to night mode', 'Allow visitors to switch to dark', 'Let guests switch the lights',
    // another lead
    'Permit visitors to choose a theme', 'Enable visitors to choose a theme', 'Help visitors choose a theme', 'Choose a theme',
    // another quantifier or two of them, no grantee
    'Let some visitors choose a theme', 'Let these guests choose a theme', 'Let no visitors choose a theme', 'Let any all visitors choose a theme',
    'Let choose a theme', 'Allow to choose a theme',
    // a possessive grantee
    "Let guest's choose a theme", "Let guests' choose a theme", "Let the guest's kids choose a theme", 'Let guest\u2019s choose a theme',
    // '?', a no-break space, an ellipsis, a parenthetical
    'Let visitors choose a theme?', 'Let visitors\u00A0choose a theme', 'Let visitors choose a theme\u2026', 'Let visitors choose a theme (beta)',
  ]) assert.equal(grantedOwnPreferenceName(name), false, name)
  for (const value of [undefined, null, 7, ['Let visitors choose a theme']]) assert.equal(grantedOwnPreferenceName(value), false, String(value))
})

test('CU-788: a probe of another name keeps main - the clicked name as sent must be of the shape too', () => {
  const probe = (sentLabel) => cell(web.classify(click, { url: 'https://app.example/', sentLabel, target: { role: 'button', name: 'Let any visitor choose a theme' } }))
  assert.equal(probe('Let any visitor choose a theme'), 'free')
  assert.equal(probe('Appearance: Let any visitor choose a theme'), 'permission+physical')
  assert.equal(probe('Let any visitor choose a theme now'), 'permission+physical')
})
