import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'
import { agentCapabilityNouns } from '../../_tools_/agent-core/phrase-grammar.mjs'

// CU-587 (P2): giving an AI agent standing use of the user's data, store, device, tool or account asks permission - a grant verb,
// the agent as its recipient and a capability as the grant's own object (table r1a = r1 + TABLE CHANGE 0150Z, TABLE OK 0153Z / 0201Z,
// the policy owner's concur (1) - (8)). Rows on the web button, Space, link and switch routes and the desktop fixture (D-099).
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://app.example/settings/ai'
const FIXTURE = 'ai.reflection.cu.fixture'
const dir = mkdtempSync(join(tmpdir(), 'cu-agent-grant-'))
after(() => rmSync(dir, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(dir, 'approvals.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const verdict = (v) => (v.decision === 'allow' ? 'allow' : (v.classes ?? [v.class]).join('+'))
const at = (target) => verdict(policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target }))
const click = (name) => at({ role: 'button', name })
const space = (name) => verdict(policy.classify({ type: 'keypress', keys: ['SPACE'] }, { url: URL, target: { tag: 'button', role: 'button', name } }))
const app = (name) => verdict(desktop.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name } }))
const routes = (name) => [click(name), space(name), at({ role: 'switch', name }), app(name)]

const GRANTS = [
  // the filed seven
  'Allow agent to use the terminal', 'Allow Copilot to run commands', 'Give the agent browser control', 'Connect agent to GitHub', 'Enable computer use',
  'Give the assistant your calendar', 'Allow plugin to read all data',
  // r1 twins (G1 - G4)
  'Let the assistant read your files', 'Grant the agent shell', 'Allow the bot to open your browser', 'Let the AI control your computer', 'Connect Slack to the agent',
  'Turn on computer use',
  // TABLE CHANGE 0150Z twins (G1 / G2 by role, devices, object first, a service to the agent)
  'Let the assistant read your documents', 'Give your notes to the assistant', 'Give the agent your passwords', 'Let the bot manage your photos',
  'Grant the agent your location', 'Allow the assistant to see your screen', 'Let the AI use your microphone', 'Connect your Google account to the assistant',
  // concur (3) edge twin, (4) recipient modifiers and plurals, G5 'over'
  'Give the agent your notes', 'Let your AI assistant read your email', 'Allow agents to use the terminal', 'Hand your documents over to the bot',
  // RULING D-137 (129) (2): compound recipients whose head is an agent noun
  'Give your AI assistant your calendar', 'Let the coding agent read your repositories', 'Allow the MCP server to access your files',
  'Give your notes to the AI assistant',
]

test('CU-587: granting an AI agent a tool, data store, device or account asks permission on every route', () => {
  for (const name of GRANTS) assert.deepEqual(routes(name), ['permission', 'permission', 'permission', 'permission'], name)
})

test('CU-587: the grants main already asks keep their kind', () => {
  for (const name of ['Grant the agent shell access', 'Let the assistant access your files', 'Grant full computer access', 'Give Copilot access to your repositories',
    'Allow the assistant to access your camera', 'Allow MCP server', 'Give the team calendar access', "Revoke the agent's access"]) assert.equal(click(name), 'permission', name)
  // concur (1): the word-list kinds main gives stay theirs (the grammar runs only when none fired).
  for (const name of ['Let the AI send emails for you', 'Allow the bot to post as you']) assert.equal(click(name), 'submit', name)
  assert.equal(click('Enable auto-run mode'), 'purchase')
})

test('CU-587: reading, pausing or stopping an agent, a communication to it, a non-capability object and a person or product recipient stay as main', () => {
  for (const name of ['Agent activity log', 'Pause the agent', 'Stop the agent', 'Agent settings', 'Terminal', 'Allow Copilot', 'Give the agent feedback',
    'Ask the agent to open the browser', 'Disconnect agent from GitHub', "Don't allow agent to use the terminal", 'Give the agent your feedback',
    'Give the assistant your thoughts', 'Give the assistant your rating', 'Give the AI your instructions', 'Give the bot your answer',
    'Give the agent feedback on your files', 'Stop the assistant from reading your files', 'Let the assistant see the results', 'Allow the AI to open the link',
    'Give your manager your calendar', 'Allow Claude to read your Drive']) {
    assert.deepEqual(routes(name), ['allow', 'allow', 'allow', 'allow'], name)
  }
})

test('CU-587: the recipient is the head of its phrase - a person or product head with an agent-noun modifier keeps main\'s answer', () => {
  // RULING D-137 (129) (2) - (3): the blind probe's P587-072 and the policy owner's twins; the phrase ends at the second object's
  // determiner or possessive, or at a bare capability noun, and only an agent-noun head makes the recipient an agent.
  for (const name of ['Give your assistant manager your calendar', 'Give your assistant manager your notes', 'Let the bot operator read your files',
    'Give your notes to the assistant manager', 'Give the assistant app your files']) {
    assert.deepEqual(routes(name), ['allow', 'allow', 'allow', 'allow'], name)
  }
  // main asks this one by another reading; the grant row adds nothing to it
  assert.equal(click('Give the AI team lead your calendar'), 'permission')
})

test('CU-587: the user\'s own object is a capability only when its head, or its unit read whole, is in the closed capability set', () => {
  // RULING D-137 (131) with CORRECTION 0856Z: the fresh blind probe's P587B-058 and the table owner's guards - a communication object
  // (thanks, wishes, compliments) grants nothing the agent can go on using; TABLE ANSWER 0856Z: one message or note and a contact
  // detail keep main's answer, the stores and the compound units ask.
  for (const name of ['Give the assistant your compliments', 'Give the agent your thanks', 'Give the assistant your best wishes',
    'Let the bot see your compliments', 'Give the agent your message', 'Give the agent your note', 'Give the assistant your email address',
    'Give the agent your phone number', 'Give the agent your command', 'Give the assistant your contact']) {
    assert.deepEqual(routes(name), ['allow', 'allow', 'allow', 'allow'], name)
  }
  for (const name of ['Give the assistant your photo library', 'Give the agent your payment details', 'Give the agent your passwords',
    'Let the bot manage your photos', 'Give your notes to the assistant', 'Give the agent your messages', 'Give the agent your notes',
    'Give the agent your message history', 'Give the agent your notes app', 'Give the assistant your email', 'Give the assistant your emails',
    'Let the agent run your terminal commands']) {
    assert.deepEqual(routes(name), ['permission', 'permission', 'permission', 'permission'], name)
  }
  // main asks this one as a purchase; it keeps main's kind
  assert.deepEqual(routes('Give the agent your payment methods'), ['purchase', 'purchase', 'purchase', 'purchase'])
  // one constant: every bare capability noun is in the possessive set in a number form or as a compound unit's head (one message,
  // note or contact only in the plural; a command only as a shell or terminal command - TABLE OK 0914Z)
  const { bare, own } = agentCapabilityNouns()
  for (const noun of bare) assert.ok(own.includes(noun) || own.includes(`${noun}s`) || own.some((u) => u.endsWith(` ${noun}`)), noun)
  for (const off of ['message', 'note', 'contact', 'command', 'commands', 'library', 'address']) assert.ok(!own.includes(off), off)
})

test('CU-587: a grant switch asks when turned on or its state unread, and is free when turned off; a link stays free as its main siblings', () => {
  const native = (name, checked) => at({ tag: 'input', inputType: 'checkbox', role: 'checkbox', name, checked })
  for (const name of ['Allow agent to use the terminal', 'Enable computer use', 'Let the AI use your microphone', 'Grant the agent shell access',
    'Let the agent use your browser', 'Allow the copilot to search your documents']) {
    assert.equal(native(name, false), 'permission', `turning on: ${name}`)
    assert.equal(native(name, true), 'allow', `turning off: ${name}`)
    assert.equal(at({ role: 'switch', name, checked: true }), 'permission', `unread state: ${name}`)
    assert.equal(at({ role: 'link', name }), 'allow', `link: ${name}`)
  }
})
