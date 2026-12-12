import assert from 'node:assert/strict'
import { test } from 'node:test'
import { typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-740 (table r1a: r1 + the table owner's TABLE CHANGE 0542Z, the policy owner's concur (1) - (6)): in a transfer-act zone the
// other party's identifier asks in every word order of one shared reading - the prefixed possessive (main), the party used
// attributively, and the party postposed by 'of' / 'for' - over main's CU-738 determiner, party and identifier sets.
const Z = 'Transfer this team to another account.'
const ask = (entries, zone, why) => assert.deepEqual(typedConfirmClasses(entries, zone), ['permission'], why)
const free = (entries, zone, why) => assert.deepEqual(typedConfirmClasses(entries, zone), [], why)
const PARTIES = ['owner', 'admin', 'administrator', 'recipient', 'member', 'user', 'person', 'teammate', 'collaborator']
const IDS = ['username', 'user name', 'user ID', 'user-id', 'login name', 'login ID', 'email', 'e-mail', 'E-mail address', 'email address']
const cap = (s) => s[0].toUpperCase() + s.slice(1)

test('CU-740 T1: the party postposed by of / for asks in a transfer zone', () => {
  ask(['E-mail address of the recipient'], [Z], "a1, the finder's row")
  ask(['Username of the new owner:'], ['Transfer ownership'], 'a2')
  ask(['User ID of the new admin'], ['Hand the workspace over to its new owner.'], 'a3')
  ask(['Login name for the new owner'], ['Transfer ownership'], 'a4')
  ask(['E-mail of your teammate'], ['Transfer this project to another member.'], 'a5')
  ask(['Team'], [Z, 'Email address of the recipient:'], 'a6, the zone arm')
})

test('CU-740 Q1: the party used attributively asks (label and after a typing verb)', () => {
  ask(['Recipient e-mail address'], [Z], 'a7')
  ask(['New owner username:'], ['Transfer ownership'], 'a8')
  ask(['Team'], [Z, 'Recipient email:'], 'a7 in the zone arm')
  ask(['Team'], [Z, 'Enter the recipient e-mail address.'], 'after a typing verb')
  ask(['Team'], ['Transfer ownership', 'Type the new admin username here.'], 'after a typing verb, new before the party')
})

test('CU-740 twins: determiners, new, spellings, colon, of and for', () => {
  for (const det of ['the', 'your', 'their']) {
    for (const nw of ['', 'new ']) {
      ask([`E-mail address of ${det} ${nw}recipient`], [Z], `of ${det} ${nw}recipient`)
      ask([`Email for ${det} ${nw}owner:`], ['Transfer ownership'], `for ${det} ${nw}owner`)
      ask(['Team'], [Z, `Username of ${det} ${nw}member`], `zone arm, ${det} ${nw}member`)
    }
  }
  for (const id of ['Email', 'E-mail', 'email', 'E-mail address']) {
    ask([`${id} of the recipient`], [Z], `${id}, no colon`)
    ask([`${id} of the recipient:`], [Z], `${id}, colon`)
    ask([`${id} for the recipient`], [Z], `${id}, for`)
  }
  ask(['The e-mail address of the new owner'], ['Transfer ownership'], 'a determiner on the identifier too')
  ask(['Your e-mail address for the new owner:'], ['Transfer ownership'], 'collision: an own field and a party identifier ask')
})

test('CU-740 parity: one reading - every party noun with every identifier asks in all three orders, both arms', () => {
  for (const p of PARTIES) {
    for (const id of IDS) {
      for (const label of [`The ${p}'s ${id}`, `${cap(p)} ${id}`, `${cap(id)} of the ${p}`]) {
        ask([label], [Z], `entry: ${label}`)
        ask(['Team'], [Z, `${label}:`], `zone: ${label}`)
      }
    }
  }
  for (const noun of ['account', 'company', 'workspace', 'organisation']) {
    for (const label of [`The ${noun}'s e-mail`, `${cap(noun)} e-mail`, `E-mail of the ${noun}`]) {
      free([label], [Z], `outside the party set, every order keeps main's answer: ${label}`)
    }
  }
})

test("CU-740 keep: main's asks stay", () => {
  ask(["Recipient's e-mail address"], [Z], 'k1')
  ask(['E-mail address:'], ['Hand the workspace over to its new owner.'], 'k2')
  ask(['Email'], [Z, 'Enter the e-mail address of the recipient.'], 'k3, the typing-verb arm')
  ask(['Username'], ['Transfer ownership'], 'k4')
  ask(['Email'], ['Type the new owner email below.', Z], 'k5')
})

test("CU-740 free: near rows keep main's answer", () => {
  free(['E-mail address of the recipient'], ['Sign in to your account'], 'f1, no transfer act')
  free(['Email address of the recipient'], ['Send money to a friend in seconds.'], 'f2, no transfer act')
  free(['E-mail address of the recipient'], ['Ownership can be transferred later from Settings.'], 'f3, points elsewhere')
  free(['E-mail address of the recipient'], ['Your account will be deleted.'], 'f4, a destroy zone (personal field)')
  free(['Team'], [Z, 'The e-mail address of the recipient gets a notice.'], 'f5, a statement')
  free(['New username of the owner:'], ['Transfer ownership'], "f6, 'new' on the identifier is a rename")
  free(["Recipient's username"], ['Send money to a friend in seconds.'], "f7, the finder's near row")
  free(['Email address'], ['We will email you when the file transfer finishes.'], "f7, the finder's near row")
  free(['E-mail address of the new account'], [Z], 'f8, outside the party set')
  free(['E-mail address of the company'], [Z], 'f9, outside the party set')
  free(['New user name:'], ['Transfer ownership'], 'a rename, no party')
  free(['E-mail address of the recipient.'], [Z], "a period-final label keeps main's answer (postposed)")
  free(["The new owner's e-mail address."], [Z], "a period-final label keeps main's answer (prefixed)")
  free(['Recipient e-mail address.'], [Z], "a period-final label keeps main's answer (attributive)")
  free(['E-mail address of a new owner'], [Z], "'a' before the party keeps main's answer, as the prefixed order")
})
