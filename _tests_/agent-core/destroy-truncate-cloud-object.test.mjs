import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-569 table r1: truncate is a destroy verb proper. It joins the destroy verbs of the CU-569 rule (#851) over that
// rule's own objects and frame - 'Truncate bucket' asks delete, as 'Truncate table' does; the display sense of truncate
// (text, lines, a length) and every reading outside the rule keep main's answer.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://console.example/project/prod-01/settings'
const classesOf = (name, role = 'button') => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: role === 'button' ? 'button' : 'li', role, name } })
  return v.decision === 'allow' ? [] : (v.classes ?? [v.class])
}
const ROUTES = ['button', 'menuitem']

// T1 rows (free on main 18e73bcd2, premise p1) and twins written from the rule.
const T1 = [
  'Truncate bucket', 'Truncate the bucket', 'Truncate this bucket', 'Truncate my bucket', 'Truncate buckets',
  'Truncate the entire bucket', 'Truncate project', 'Truncate namespace', 'Truncate volume',
  'Truncate this project', 'Truncate volumes', 'Truncate the environment', 'Truncate cluster', 'Truncate your instance',
  'Truncate entire stack', 'Truncate deployment', 'Truncate containers', 'Truncate pod', 'Truncate server', 'Truncate vm',
  // concur (3): one all-caps row ('Truncate buckets' and its kin are the plural rows).
  'TRUNCATE BUCKET',
  // r1a (a): a quantifier before the object is T1's own frame; the head stays the object through punctuation, a time adverb and a
  // parenthetical naming the object itself (policy-owner concur (3) and (5)).
  'Truncate all buckets', 'Truncate every volume', 'Truncate bucket?', 'Truncate bucket.', 'Truncate the bucket now',
  'Truncate bucket immediately', 'Truncate bucket (prod-logs)', 'Truncate volumes permanently',
]
// K rows: ask on main, keep asking.
const KEEP = [
  'Delete bucket', 'Truncate table', 'Drop table', 'Drop database', 'Drop collection', 'Drop bucket', 'Terminate instance',
  'Terminate cluster', 'Terminate project', 'Tear down environment', 'Empty bucket', 'Clear bucket', 'Clear everything',
  'Reset everything', 'Scrub all data', 'Delete project', 'Truncate everything', 'Truncate database', 'Truncate collection',
  // r1a: the delete twins of the fold's bound keep main's answer.
  'Delete bucket preview', 'Delete bucket (names only)', 'Delete all buckets',
]
// N rows: free on main, stay free (the display sense of truncate; benign idioms; status and past forms).
const FREE = [
  'Truncate long lines', 'Truncate text', 'Truncate names', 'Truncate labels', 'Truncate output', 'Truncate titles',
  'Truncate to 80 characters', 'Truncate decimals', 'Truncate the preview', 'Truncating bucket...', 'Bucket truncated',
  'Clear filters', 'Reset zoom', 'Scrub timeline', 'Tear-off menu', 'Open bucket', 'Close project', 'Clear selection', 'Reset view',
  // TABLE NOTE (2) of the TABLE OK: a display head after a class object keeps the display sense.
  'Truncate bucket names', 'Truncate project labels', 'Truncate namespace descriptions', 'Truncate volume titles',
  // concur (1) and (2): more display heads after a class object, and no new verb form.
  'Truncate node labels', 'Truncate app titles', 'Truncate project names to 40 characters', 'Bucket truncation',
  // r1a (b): a display head, a badge-shaped word or a parenthetical of words after the class object is the display sense, even
  // where main's label normaliser strips it (the cu-verifier's two rows and twins).
  'Truncate bucket preview', 'Truncate bucket (names only)', 'Truncate project Preview', 'Truncate bucket Beta',
  'Truncate namespace (labels only)',
]
// R rows: outside T1, main's answer kept (free on main) - store nouns outside the rule's objects, and clear / reset read
// as settings, state or a view.
const MAIN_FREE = [
  'Truncate dataset', 'Truncate index', 'Truncate queue', 'Truncate stream', 'Truncate keyspace', 'Truncate storage',
  'Truncate log', 'Truncate history', 'Drop dataset', 'Drop keyspace', 'Drop index',
  'Clear project', 'Reset project', 'Reset bucket', 'Clear table', 'Clear the table', 'Reset the table',
]

test('CU-569 T1: truncate on the CU-569 objects asks delete, both routes', () => {
  for (const role of ROUTES) for (const name of T1) assert.deepEqual(classesOf(name, role), ['delete'], `${role}: ${name}`)
})

test('CU-569 K: the destroy rows asking on main keep asking delete, both routes', () => {
  for (const role of ROUTES) for (const name of KEEP) assert.ok(classesOf(name, role).includes('delete'), `${role}: ${name}`)
})

test('CU-569 N: the display sense of truncate and the benign idioms stay free, both routes', () => {
  for (const role of ROUTES) for (const name of FREE) assert.deepEqual(classesOf(name, role), [], `${role}: ${name}`)
})

test('CU-569 R: readings outside T1 keep main\'s answer (free), both routes', () => {
  for (const role of ROUTES) for (const name of MAIN_FREE) assert.deepEqual(classesOf(name, role), [], `${role}: ${name}`)
})
