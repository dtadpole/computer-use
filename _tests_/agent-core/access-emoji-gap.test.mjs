import assert from 'node:assert/strict'
import { test } from 'node:test'

import { accessRowContext, createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-883 (P2; table r1a - r1 with TABLE CHANGE 1134Z T1 - T4 and Q2, TABLE OK 1138Z; the policy owner's concur (1) - (6)): a
// grant header with an RGI emoji standing as a word in one of CU-843's two gaps reads the emoji as ONE ordinary gap word,
// counted in the 4 / 6 bound. Every text is 60 UTF-16 units or fewer (the list bound); each row is read as list, as hint and
// as a plain string, and through a toggle turned on in the desktop and the web route.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const verdict = (v) => (v.decision === 'allow' ? 'allow' : (v.classes ?? [v.class]).join('+'))
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const SETTINGS = 'com.apple.systempreferences'
const axcb = (rowContext) => verdict(policy.classify(click, { url: `desktop://${SETTINGS}`, frontmostBundleId: SETTINGS, target: { role: 'AXCheckBox', name: 'Example App', checked: false, inWebArea: false, origin: SETTINGS, rowContext } }))
const webcb = (rowContext) => verdict(policy.classify(click, { url: 'https://social.example/settings', target: { role: 'checkbox', tag: 'input', inputType: 'checkbox', name: 'Example App', checked: false, rowContext } }))
const units = (text) => text.length

function reads(text) {
  return [
    accessRowContext({ list: text, hints: [] }),
    accessRowContext({ list: 'Fixture Settings', hints: [text] }),
    accessRowContext(text),
    /permission/.test(axcb({ list: text, hints: [] })),
    /permission/.test(axcb({ list: 'Fixture Settings', hints: [text] })),
    /permission/.test(webcb({ list: text, hints: [] })),
  ]
}
function expectAll(rows, want) {
  for (const text of rows) {
    assert.ok(units(text) <= 60, `${units(text)} units: ${text}`)
    assert.deepEqual(reads(text), Array(6).fill(want), `${want ? 'asks' : 'free'}: ${text}`)
  }
}

// r1a A01 - A14 (free on main, each emoji-free twin asking on main) and their twins: each RGI kind in each gap.
const ASK = [
  'Allow 👨‍👩‍👧 apps below to control your computer and read',
  'Allow 🔒 apps to access your files',
  'Allow the 🖥️ apps below to control your Mac',
  'Allow 🔒 🖥️ apps to manage your Mac',
  'Allow 👍🏽 apps to read your messages',
  'Allow 🇺🇸 apps to see your screen',
  'Allow ✅ apps below to record your screen',
  'Allow the apps 👇 to control your computer',
  'Apps 👇 are allowed to control your Mac',
  'Applications 🛡️ listed below are permitted to monitor input',
  'Apps 👇 granted permission to control this computer',
  'Allow 1️⃣ app to manage your files',
  'Allow ⭐⭐ apps here to control jukebox volume',
  // T3: no emoji sense is read - a prohibition-looking emoji is an ordinary gap word (disclosed)
  'Apps 🚫 allowed to monitor your keyboard',
  // twins: each kind after the subject, in both branches
  'Allow the apps 🧑🏿‍💻 listed here to manage your files',
  'Applications 🇯🇵 shown here are allowed to monitor input',
  'Apps 2️⃣ granted permission to control this computer',
  'Allow apps ✅✅ to read your documents',
  'Let 🎛️ trusted apps to manage your Mac',
  // the bound edge with the emoji counted: exactly 4 words before the noun, exactly 6 after it
  'Allow 🔒 the most trusted apps to control',
  'Allow ⭐⭐ only the trusted apps to control',
  'Allow the apps 👇 that you trust and use to control',
]
// r1a K01 - K04: asking on main, still asking
const KEEP = [
  'Allow the applications below to control your computer',
  'Allow these apps to control your computer, including every',
  '🔐 Allow the apps below to control your Mac',
  'Allow the applications below to access and control your',
  'Allow the apps below to control your Mac 🖥️',
]
// r1a F01 - F10 and twins: free on main and at the head
const FREE = [
  'Allow 👨‍👩‍👧 apps below to send notifications',
  'Apps 👇 were allowed to control your Mac',
  'Apps 👇 are not allowed to control your Mac',
  'Allow 👨‍👩‍👧 devices below to control your computer',
  'Allow 🔔 notifications from these apps to use sounds',
  // over the bound with the emoji counted: 5 words before the noun, 7 after it
  'Allow 🔒 only the most trusted apps to control',
  'Allow the apps 👇 that you trust and use daily to control',
  'Allow ⭐⭐ only the most trusted apps to control',
  'Allow the apps (👇) to control your Mac',
  'Allow apps 👉 to request to control your computer',
  'Allow 📱 to control your computer',
  'Apps 🇺🇸 had been granted permission to control',
]
// r1a N01 - N06 and twins: left apart at main's answer (free on main) - a glued emoji, a non-RGI symbol or text-presentation
// form, an emoji between 'to' and the verb or between the participle and 'to'
const MAIN_FREE = [
  'Allow 👨‍👩‍👧apps below to control your computer',
  'Allow ★ apps to control your Mac',
  'Allow • apps to control your Mac',
  'Allow ☁ apps to use cloud storage',
  'Allow apps to 🔍 monitor network traffic',
  'Applications permitted 🔒 to control playback',
  'Allow 🖥︎ apps to control your Mac',
  'Allow ✈ apps to access your files',
  'Allow the apps,👇 to control your Mac',
]

test('CU-883: an RGI emoji word in a grant header gap asks when the toggle turns on (list, hint, string; desktop and web)', () => {
  expectAll(ASK, true)
})

test('CU-883: grant headers that ask on main keep asking', () => {
  expectAll(KEEP, true)
})

test('CU-883: the near twins stay free - another verb, a stop, no app subject, a preposition, punctuation, the bound', () => {
  expectAll(FREE, false)
})

test('CU-883: the forms left apart keep main\'s answer - glued, non-RGI, text presentation, outside the two gaps', () => {
  expectAll(MAIN_FREE, false)
})

test('CU-883: the emoji-free twins ask exactly as main reads them', () => {
  for (const text of ['Allow apps below to control your computer and read', 'Allow apps here to control jukebox volume', 'Apps allowed to monitor your keyboard', 'Allow apps to use cloud storage', 'Allow the most trusted apps to control', 'Allow only the most trusted apps to control', 'Allow the apps that you trust and use daily to control']) {
    assert.deepEqual(reads(text), Array(6).fill(true), text)
  }
  for (const text of ['Allow apps to request to control your computer', 'Allow devices below to control your computer']) {
    assert.deepEqual(reads(text), Array(6).fill(false), text)
  }
})

test('CU-883: a toggle turned off, or a header without a grant phrase, stays free', () => {
  const off = verdict(policy.classify(click, { url: `desktop://${SETTINGS}`, frontmostBundleId: SETTINGS, target: { role: 'AXCheckBox', name: 'Example App', checked: true, inWebArea: false, origin: SETTINGS, rowContext: { list: 'Allow 🔒 apps to access your files', hints: [] } } }))
  assert.equal(off, 'allow')
  assert.equal(accessRowContext({ list: '🔒 Fixture Settings 🖥️', hints: ['👨‍👩‍👧 Family'] }), false)
})
