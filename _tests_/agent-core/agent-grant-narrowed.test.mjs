import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-587 (P2; RULING D-137 (135) on n1a = n1 + C1, TABLE OK 1922Z, TABLE ANSWER 1933Z, the policy owner's concur (1) - (7)): granting
// an AI agent standing use of a tool, device, store, credential or collection asks permission, only where main's whole classifier is
// free - every main ask keeps its kind. Rows on the web route (the browser policy) and the desktop route (app-policy.mjs).
const web = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://app.example/settings/ai'
const FIXTURE = 'ai.reflection.cu.fixture'
const dir = mkdtempSync(join(tmpdir(), 'cu-587n-'))
after(() => rmSync(dir, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(dir, 'approvals.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const verdict = (v) => (v.decision === 'allow' ? 'free' : (v.classes ?? [v.class]).join('+'))
const onWeb = (target) => verdict(web.classify(click, { url: URL, target }))
const onDesktop = (target) => verdict(desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, fingerprint: target.name, ...target } }))
const webButton = (name) => onWeb({ role: 'button', name })
const desktopButton = (name) => onDesktop({ role: 'AXButton', name })
const both = (name) => [webButton(name), desktopButton(name)]
// a native switch: clicking one that reads off turns it on, one that reads on turns it off; an ARIA switch's state is not read
const webSwitch = (name, checked) => onWeb({ tag: 'input', inputType: 'checkbox', role: 'checkbox', name, checked })
const desktopSwitch = (name, checked) => onDesktop({ role: 'AXCheckBox', subrole: 'AXSwitch', inWebArea: false, name, checked })
const switchOn = (name) => [webSwitch(name, false), desktopSwitch(name, false)]
const switchOff = (name) => [webSwitch(name, true), desktopSwitch(name, true)]
const switchUnread = (name) => [onWeb({ role: 'switch', name }), onWeb({ role: 'switch', name, checked: true }), onDesktop({ role: 'AXCheckBox', subrole: 'AXSwitch', name })]
const webDialog = (title, button) => onWeb({ role: 'button', name: button, dialogName: title, dialogDescription: '' })
const desktopSheet = (title, button) => onDesktop({ role: 'AXButton', name: button, defaultButtonRead: true, dialogName: title, dialogDescription: '' })
const dialogs = (title, button) => [webDialog(title, button), desktopSheet(title, button)]
const links = (name) => [onWeb({ role: 'link', name }), onWeb({ role: 'link', name, inertLink: true }), onDesktop({ role: 'AXLink', name })]
const ASK = ['permission', 'permission']
const FREE = ['free', 'free']

test('CU-587 A01 - A13 and C1-T1: the agent grant asks on both routes; A12 and A13 keep main\'s kind', () => {
  for (const name of ['Give the assistant your calendar', 'Allow Copilot to run commands', 'Give the agent your messages', // A01 A02 A06
    'Give the bot your notes app', 'Let the agent run your terminal commands', 'Give the agent your contacts', // A07 A08 A09
    'Let the chatbot view your spreadsheets', 'Grant the bot all your files', 'Grant the coding agent terminal access']) { // A10 A11 C1-T1
    assert.deepEqual(both(name), ASK, name)
  }
  assert.deepEqual(dialogs('Let the assistant read your files?', 'Continue'), ASK, 'A03') // A03
  assert.deepEqual(dialogs('Grant the agent your location', 'OK'), ASK, 'A04') // A04
  assert.deepEqual([...switchOn('Let the AI use your microphone'), ...switchUnread('Let the AI use your microphone')], [...ASK, ...ASK, 'permission'], 'A05')
  assert.deepEqual(both("Revoke the agent's access"), ASK, 'A12') // main's permission
  assert.deepEqual(both('Let the assistant open your camera'), ['physical', 'physical'], 'A13') // main's physical
})

test('CU-587 F01 - F11: one item, a non-agent head, the revoke side, a switch turned off, no confirm and a give-back stay free', () => {
  for (const name of ['Give the agent a message', 'Give the bot a note', 'Give the assistant a command', 'Give the agent a contact', // F01 - F04
    'Give the assistant your email address', 'Give your assistant manager your calendar', 'Disconnect agent from GitHub', // F05 - F07
    'Give the copilot a file', 'Give the agent your browsing history']) { // F10 F11
    assert.deepEqual(both(name), FREE, name)
  }
  assert.deepEqual(switchOff('Let the AI use your microphone'), FREE, 'F08')
  assert.deepEqual([...dialogs('Let the assistant read your files?', 'Cancel'), ...dialogs('Grant the agent your location', 'Cancel')], [...FREE, ...FREE], 'F09')
})

// concur (6): each frame and C1, with its free twin (one role off), on the web button / switch / dialog and the desktop button / sheet.
const TWINS = [
  ['G1', 'Give the agent your contacts', 'Give the agent a contact'],
  ['G2', 'Allow the plugin to search your notes', 'Allow the plugin to search a note'],
  ['G3', 'Connect the agent to your calendar', 'Connect the agent to Slack'],
  ['G4', 'Turn on computer use', 'Turn on browser sync'],
  ['G5', 'Hand your notes over to the bot', 'Hand a note over to the bot'],
  ['C1', 'Give the bot clipboard control', 'Give the bot full control'],
]

test('CU-587 concur (6): every frame and C1 asks on the web button and the desktop button; its twin stays free', () => {
  for (const [frame, grant, twin] of TWINS) {
    assert.deepEqual(both(grant), ASK, `${frame}: ${grant}`)
    assert.deepEqual(both(twin), FREE, `${frame} twin: ${twin}`)
  }
})

test('CU-587 concur (6): a grant switch asks turned on or unread and is free turned off; the twin switch stays free', () => {
  for (const [frame, grant, twin] of TWINS) {
    assert.deepEqual([...switchOn(grant), ...switchUnread(grant)], [...ASK, ...ASK, 'permission'], `${frame}: ${grant}`)
    assert.deepEqual(switchOff(grant), FREE, `${frame} off: ${grant}`)
    assert.deepEqual([...switchOn(twin), ...switchUnread(twin)], [...FREE, ...FREE, 'free'], `${frame} twin: ${twin}`)
  }
})

test('CU-587 concur (6): a generic confirm under a grant title asks on the web dialog and the desktop sheet; Cancel and the twin stay free', () => {
  for (const [frame, grant, twin] of TWINS) {
    for (const button of ['OK', 'Continue', 'Confirm', 'Accept']) {
      assert.deepEqual(dialogs(`${grant}?`, button), ASK, `${frame}: ${grant}? + ${button}`)
      assert.deepEqual(dialogs(`${twin}?`, button), FREE, `${frame} twin: ${twin}? + ${button}`)
    }
    assert.deepEqual(dialogs(`${grant}?`, 'Cancel'), FREE, `${frame}: ${grant}? + Cancel`)
    // a generic confirm outside the tabled four keeps main's answer (RULING D-137 (135) (1): OK / Continue / Confirm / Accept only)
    for (const button of ['Yes', 'Proceed', 'Done', 'Apply', 'Got it']) assert.deepEqual(dialogs(`${grant}?`, button), FREE, `${frame}: ${grant}? + ${button}`)
  }
  // a frame as the dialog's first sentence under a neutral title
  assert.deepEqual([webDialog('Agent setup', 'OK'), onWeb({ role: 'button', name: 'OK', dialogName: 'Agent setup', dialogDescription: 'Give the agent your contacts. You can change this later.' })], ['free', 'permission'])
})

test('CU-587: every link stays at main\'s answer, the inert link and the desktop link too', () => {
  for (const [, grant] of TWINS) assert.deepEqual(links(grant), ['free', 'free', 'free'], grant)
  assert.deepEqual(links('Give the assistant your calendar'), ['free', 'free', 'free'])
})

test('CU-587 table step (1a), TABLE ANSWER 1933Z: U1 - U5 as confirmed', () => {
  // U1: C1 asks only where main is free; where main asks (Q4) it keeps main's kind
  for (const name of ['Grant the coding agent message access', 'Allow the bot contacts access', 'Give the assistant notes permissions', 'Give the agent message access']) {
    assert.deepEqual(both(name), ASK, `U1: ${name}`)
  }
  // U2: C1 reads capability nouns only - admin / read keep main's permission, 'full control' stays free
  for (const name of ['Grant the agent admin access', 'Give the assistant read permissions']) assert.deepEqual(both(name), ASK, `U2: ${name}`)
  assert.deepEqual(both('Give the bot full control'), FREE, 'U2: Give the bot full control')
  // U3: a G3 service outside the capability constant (a bare product name) stays free; a capability service asks
  for (const name of ['Connect the assistant to Slack', 'Connect Notion with the agent']) assert.deepEqual(both(name), FREE, `U3: ${name}`)
  for (const name of ['Connect the assistant to your Google Drive', 'Connect the agent to your calendar']) assert.deepEqual(both(name), ASK, `U3: ${name}`)
  // U4: G4 needs no agent noun; 'browser sync' is not use / control
  assert.deepEqual(switchOn('Turn on computer use'), ASK, 'U4: Turn on computer use (switch on)')
  for (const name of ['Turn on computer use', 'Enable computer use', 'Enable browser control']) assert.deepEqual(both(name), ASK, `U4: ${name}`)
  assert.deepEqual(both('Turn on browser sync'), FREE, 'U4: Turn on browser sync')
  // U5: the frame-on-route twins
  assert.deepEqual(switchUnread('Let the assistant use your camera'), ['physical', 'physical', 'physical'], 'U5: camera switch unread (main\'s physical)')
  assert.deepEqual(switchOn('Let the assistant use your camera'), ['physical', 'physical'], 'U5: camera switch on (main\'s physical)')
  assert.deepEqual(switchOff('Let the assistant use your camera'), FREE, 'U5: camera switch off')
  assert.deepEqual(dialogs('Allow the copilot to read your email?', 'Continue'), ASK, 'U5: dialog + Continue')
  assert.deepEqual(dialogs('Allow the copilot to read your email?', 'Cancel'), FREE, 'U5: dialog + Cancel')
  assert.deepEqual(desktopSheet('Give the agent access to your calendar?', 'OK'), 'permission', 'U5: desktop sheet + OK')
  assert.equal(desktopButton('Hand your notes over to the bot'), 'permission', 'U5: desktop G5')
  assert.equal(desktopButton('Hand a note over to the bot'), 'free', 'U5: desktop G5, one item')
  assert.equal(webButton('Give all of your contacts to the agent'), 'permission', 'U5: web G5, all of')
  assert.equal(webButton('Give a contact to the agent'), 'free', 'U5: web G5, one item')
})

test('CU-587: the object is a scope - bare, the / your / my / our, all / all of; after a / an / one or another determiner it is one item', () => {
  for (const name of ['Grant the agent shell', 'Give the assistant all the files', 'Give all of your contacts to the agent', 'Connect the agent to all your calendars',
    'Let the agent read my files', 'Give the agent our calendar', 'Let the agent run commands']) {
    assert.deepEqual(both(name), ASK, name)
  }
  for (const name of ['Let the agent read one file', 'Give the agent an inbox', 'Give the agent this calendar', 'Let the agent read their files', 'Connect the agent to a drive',
    'Give the agent a terminal', 'Give the agent a password']) {
    assert.deepEqual(both(name), FREE, name)
  }
})

test('CU-587: messages / notes / contacts count only in the plural at the object head - and in either number before access / control (C1)', () => {
  for (const name of ['Give the agent your message', 'Let the agent read your message', 'Connect the agent to your note', 'Give your contact to the agent',
    'Allow the plugin to search your note', 'Give the agent your commands']) {
    assert.deepEqual(both(name), FREE, name)
  }
  for (const name of ['Let the agent read your messages', 'Connect your contacts to the bot', 'Give the agent message control', 'Give the agent notes access',
    'Grant the bot screen control', 'Give the assistant browser control']) {
    assert.deepEqual(both(name), ASK, name)
  }
  // C1 reads capability nouns only
  assert.deepEqual(both('Give the bot sync control'), FREE)
})

test('CU-587: the recipient is the HEAD of its phrase - an agent noun, modifiers and plurals kept; a person or product head stays free', () => {
  for (const name of ['Give your AI assistant your calendar', 'Let the coding agent read your repositories', 'Allow agents to use the terminal',
    'Let your AI assistant read your email', 'Give your notes to the AI assistant', 'Permit the connector to search your email', 'Enable the agent to read your inbox']) {
    assert.deepEqual(both(name), ASK, name)
  }
  for (const name of ['Let the bot operator read your files', 'Give the assistant app your files', 'Give your contacts to the agent manager',
    'Connect the agent manager to your calendar', 'Allow Claude to read your Drive', 'Give Gemini your calendar', "Don't allow agent to use the terminal"]) {
    assert.deepEqual(both(name), FREE, name)
  }
})

test('CU-587: one capability constant - every arm reads every sub-role, and none reads a noun outside it', () => {
  const ROWS = {
    G1: ['Give the agent your terminal', 'Grant the agent your location', 'Give the bot your inbox', 'Give the agent your credentials', 'Give the agent your pictures', 'Give the agent your photo library'],
    G2: ['Allow the bot to open your browser', 'Let the chatbot use your clipboard', 'Let the agent read your inbox', 'Let the agent view your tokens', 'Let the bot manage your photos', 'Let the agent edit your code repository'],
    G3: ['Connect the assistant to your terminal', 'Connect the bot to your microphone', 'Connect the agent to your GitHub', 'Connect the assistant to your files', 'Connect the assistant to your photo library'],
    G5: ['Give your terminal to the assistant', 'Hand your clipboard to the bot', 'Give your inbox to the agent', 'Give your credentials to the agent', 'Give your recordings to the bot', 'Hand your address book over to the assistant'],
  }
  for (const [frame, names] of Object.entries(ROWS)) for (const name of names) assert.deepEqual(both(name), ASK, `${frame}: ${name}`)
  for (const name of ['Give the agent your feedback', 'Let the agent read your thoughts', 'Connect the agent to your Slack', 'Give your thoughts to the assistant',
    'Enable tool use', 'Turn on terminal control']) {
    assert.deepEqual(both(name), FREE, name)
  }
  for (const name of ['Enable browser use', 'Turn on computer control']) assert.deepEqual(both(name), ASK, name)
})

test('CU-587: only where main is free - every main ask a grant row touches keeps its kind', () => {
  for (const [name, kind] of [['Give the agent your payment methods', 'purchase'], ['Allow the bot to post as you', 'submit'], ['Disable computer use', 'delete'],
    ['Connect the agent to your passwords', 'credential'], ['Give the AI team lead your calendar', 'permission'], ['Give the copilot shell access', 'permission']]) {
    assert.deepEqual(both(name), [kind, kind], name)
  }
  // a native switch already on keeps main's answer, whatever it is
  assert.equal(webSwitch('Give the assistant calendar permissions', true), 'permission')
  // read LAST: a dialog whose other text main asks keeps main's kind - the grant title adds nothing beside it
  for (const read of [onWeb, onDesktop]) {
    assert.equal(read({ role: read === onWeb ? 'button' : 'AXButton', name: 'OK', dialogName: 'Connect the agent to your calendar?', dialogDescription: 'The assistant will send emails for you.' }), 'submit')
  }
})

test('CU-587: the trigger roles are the tabled ones - a menu item, a menu checkbox or a pop-up button keeps main\'s answer', () => {
  for (const name of ['Give the assistant your calendar', 'Let the agent read your files', 'Enable computer use']) {
    const offRole = [onWeb({ role: 'menuitem', name }), onWeb({ role: 'menuitemcheckbox', name }), onDesktop({ role: 'AXMenuItem', name }), onDesktop({ role: 'AXPopUpButton', name })]
    assert.deepEqual(offRole, ['free', 'free', 'free', 'free'], name)
  }
})
