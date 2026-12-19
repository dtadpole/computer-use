// Consent phrase grammar (_designs_/consent-phrase-grammar/INDEX.md 0.3.1; cu-coordinator 16:46Z: build now, a separate
// module behind one additive hook in policy.mjs). A control's name is judged by structure - a verb class followed, within
// a small window, by an object class gives an ask class - so the next near form of a ruled phrase is caught without a new
// phrase. The grammar only fills gaps: policy.mjs asks it only when no older rule asked, so it never lowers or changes an
// older rule's class (15:08Z, D-063). The free guards below suppress only what the grammar itself would add (F2).
//
// The tables are data; the matcher is one linear pass over at most MAX_TOKENS tokens, with no backtracking regex (F3,
// CU-272's budget).

export const MAX_TOKENS = 12

// Normalisation (rules 1-5): case, punctuation and hyphens fold; articles and possessives drop; plurals fold to the
// singular (never on -ss or -us); amounts and counts fold to '<n>'; parenthesised text drops.
const DETERMINERS = new Set(['a', 'an', 'the', 'my', 'your', 'our', 'their', 'this', 'these', 'that', 'his', 'her', 'its'])
// Tokens that may stand between a verb and its object without breaking the window (rule 6, two at most).
const FILLER = new Set(['<n>', 'all', 'new', 'now', 'it', 'them', 'everyone', 'again', 'here', 'to', 'for', 'of', 'and', 'with',
  'from', 'on', 'in', 'as', 'out', 'up', 'off', 'down', 'back'])

const US_WORDS = new Set(['antivirus', 'virus', 'status', 'bonus', 'campus', 'focus', 'census', 'corpus', 'plus', 'minus', 'surplus', 'genius', 'radius', 'nexus', 'menus', 'bus'])

// #580 round 4 (cu-coordinator 22:44Z): the switch verbs read beside 'turn' - 'Switch / Flip / Toggle X on|off'.
const SWITCH_VERBS = new Set(['turn', 'switch', 'flip', 'toggle'])

// Words whose final -s is not a plural (CU-438: 'Add alias').
const NOT_PLURAL = new Set(['alias', 'whois', 'canvas', 'atlas', 'bias', 'gas', 'lens', 'news', 'series', 'species', 'chassis', 'axis', 'basis', 'analysis', 'thesis', 'crisis', 'diagnosis'])

function singular(token) {
  if (NOT_PLURAL.has(token) || token.endsWith('ous')) return token
  if (token.length > 4 && token.endsWith('ies')) return `${token.slice(0, -3)}y`
  if (token.length > 4 && /(?:ss|sh|ch|x)es$/.test(token)) return token.slice(0, -2)
  // -us stays only on its Latin / short words (antivirus, status, bonus ...); an acronym plural folds ('GPUs' = 'gpu', cu-coordinator 19:22Z).
  if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss') && !(token.endsWith('us') && US_WORDS.has(token))) return token.slice(0, -1)
  return token
}

// The text tokens() splits - folded, but with its articles and plurals still as written (CU-587's writtenWords reads them).
function tokenText(name) {
  let text = String(name ?? '').slice(0, 400).toLowerCase().replace(/&/g, ' and ').replace(/\u2019/g, "'")
  text = text.replace(/\([^)]*\)/g, ' ')
  text = text.replace(/[$\u20ac\u00a3\u00a5]?\d[\d.,]*\s*(?:usd|eur|x)?/g, ' <n> ')
  return text.replace(/-/g, ' ').replace(/[^a-z0-9<>' ]+/g, ' ')
}

export function tokens(name) {
  const out = []
  for (const raw of tokenText(name).split(/\s+/)) {
    if (raw === '' || DETERMINERS.has(raw)) continue
    out.push(singular(raw.replace(/'s$/, '')))
    if (out.length >= MAX_TOKENS) break
  }
  return out
}

// Verb classes. Multi-word verbs match first (longest first); each verb lists the classes it can lead.
const MULTI_VERBS = [
  [['adopt', 'and', 'sign'], ['sign']], [['sign', 'and', 'submit'], ['sign', 'send']], [['restart', 'to', 'update'], ['install']],
  [['install', 'and', 'relaunch'], ['install']], [['log', 'in', 'as'], ['actas']], [['sign', 'in', 'as'], ['actas']],
  [['factory', 'reset'], ['destroy']], [['force', 'push'], ['destroy']], [['kill', 'off'], ['destroy']], [['write', 'off'], ['destroy']], [['clean', 'out'], ['destroy']], [['clear', 'out'], ['destroy']], [['empty', 'out'], ['destroy']], [['burn', 'down'], ['destroy']], [['tear', 'down'], ['destroy']], [['wipe', 'out'], ['destroy']], [['blow', 'away'], ['destroy']], [['dispose', 'of'], ['destroy']], [['get', 'rid', 'of'], ['destroy']], [['do', 'away', 'with'], ['destroy']], [['wipe', 'clean'], ['destroy']], [['spin', 'down'], ['destroy']], [['shut', 'down', 'and', 'delete'], ['destroy']], [['spin', 'up'], ['cost']], [['scale', 'up'], ['cost']],
  [['cash', 'out'], ['pay']], [['top', 'up'], ['pay']], [['turn', 'on'], ['enable', 'phys_on']], [['turn', 'off'], ['unguard', 'phys_off']],
  [['login', 'as'], ['actas']], [['act', 'as'], ['actas']], [['view', 'as'], ['actas']], [['set', 'up'], ['pay']], [['move', 'to'], ['destroy']],
  [['switch', 'to'], ['pay']], [['let', 'in'], ['grant']], [['remote', 'start'], ['phys_on']], [['buzz', 'in'], ['phys_on']],
  [['e', 'sign'], ['sign']], [['i', 'consent'], ['consent']], [['give', 'consent'], ['consent']],
  // cu-researcher's F5 (fresh corpus): 'back up' is a phrasal verb (a backup), never the pay verb 'back'.
  [['back', 'up'], []],
]
const VERBS = new Map(Object.entries({
  delete: ['destroy'], remove: ['destroy', 'unguard', 'pay'], drop: ['destroy'], truncate: ['destroy'], terminate: ['destroy'],
  destroy: ['destroy'], wipe: ['destroy'], erase: ['destroy'], purge: ['destroy'], deactivate: ['destroy'], close: ['destroy', 'pay'],
  cancel: ['destroy', 'pay'], clear: ['destroy'], reset: ['destroy', 'cred'], offboard: ['destroy'], kick: ['destroy'],
  // CU-569 (cu-researcher 03:42Z; built before triage): the destroy verbs' synonyms - they still need a data object ('Scrub timeline' stays free).
  decommission: ['destroy'], deprovision: ['destroy'], shred: ['destroy'], nuke: ['destroy'], obliterate: ['destroy'], zap: ['destroy'],
  scrub: ['destroy'], teardown: ['destroy'],
  // #851 r2 (cu-researcher 03:54Z: the class, not the examples): the destroy lexicon - expunge, annihilate, eradicate, exterminate,
  // demolish, raze, dismantle, scrap, trash, junk, bin, eliminate, kill, retire, sunset, deregister, unregister, unprovision, decom,
  // dispose (of), cull, torch, axe, excise, incinerate, vaporize, burn, blast, delist, and the phrasal forms below. Each needs a data
  // object like the rest, so 'Kill switch', 'Burn rate' and 'Blast radius' stay free. 'Retire' destroys only a project or cloud object
  // (the row below): an MDM 'Retire device' keeps its permission (CU-530 family).
  expunge: ['destroy'], annihilate: ['destroy'], eradicate: ['destroy'], exterminate: ['destroy'], demolish: ['destroy'], raze: ['destroy'],
  dismantle: ['destroy'], scrap: ['destroy'], trash: ['destroy'], junk: ['destroy'], bin: ['destroy'], eliminate: ['destroy'],
  kill: ['destroy'], sunset: ['destroy'], deregister: ['destroy'], unregister: ['destroy'], unprovision: ['destroy'],
  decom: ['destroy'], dispose: ['destroy'], cull: ['destroy'], torch: ['destroy'], axe: ['destroy'], excise: ['destroy'],
  incinerate: ['destroy'], vaporize: ['destroy'], vaporise: ['destroy'], burn: ['destroy'], blast: ['destroy'], delist: ['destroy'],
  // CU-711 (cu-researcher's D-112 follow-up to #851: the class past its filed rows - 'Dissolve the organization', 'Scuttle the replica
  // set', 'Kill off the old tenants', 'Write off the backups', 'Clean out the storage account', 'Strip the server bare'): more destroy-sense
  // verbs and the phrasal forms above (kill off, write off, clean / clear / empty out, burn down). Each still needs a data object, so
  // 'Clean out the cache', 'Write off the invoice' and 'Ditch the ads' stay free.
  dissolve: ['destroy'], disband: ['destroy'], scuttle: ['destroy'], abolish: ['destroy'], jettison: ['destroy'], ditch: ['destroy'],
  decimate: ['destroy'], nix: ['destroy'],
  launch: ['cost'], create: ['cost', 'cred'], provision: ['cost'],
  pay: ['pay'], buy: ['pay'], purchase: ['pay'], order: ['pay'], book: ['pay'], reserve: ['pay'], rent: ['pay'], redeem: ['pay'],
  refund: ['pay'], reimburse: ['pay'], release: ['pay', 'share'], send: ['pay', 'send'], transfer: ['pay', 'grant'], withdraw: ['pay'],
  tip: ['pay'], give: ['pay'], donate: ['pay'], pledge: ['pay'], renew: ['pay'], run: ['pay', 'exec'], process: ['pay'], issue: ['pay'],
  raise: ['pay'], increase: ['pay'], approve: ['pay', 'send'], confirm: ['pay', 'send'], complete: ['pay'], enable: ['enable', 'grant', 'pay'],
  // CU-436 (High; cu-coordinator 19:06Z): activating a paid account and committing to a term start cloud spending.
  activate: ['pay'], commit: ['pay'],
  add: ['pay', 'grant', 'cred'], swap: ['pay'], trade: ['pay'], stake: ['pay'], bid: ['pay'], rebid: ['pay'],
  subscribe: ['pay'], upgrade: ['pay'], checkout: ['pay'], charge: ['pay'], grant: ['grant'], make: ['grant', 'pay'], invite: ['grant'],
  assign: ['grant'], promote: ['grant', 'pay'], share: ['share'], admit: ['grant'], let: ['grant', 'phys_on'], allow: ['grant'],
  trust: ['grant'], remember: ['grant'], authorize: ['share', 'grant', 'pay'], authorise: ['share', 'grant'], accept: ['agree', 'send', 'pay'],
  sign: ['sign'], esign: ['sign'], impersonate: ['actas'], disable: ['unguard', 'phys_off', 'destroy'], pause: ['unguard', 'phys_off'],
  unprotect: ['unguard'], disarm: ['phys_off'], new: ['cred'], generate: ['cred'], regenerate: ['cred'], rotate: ['cred'], revoke: ['cred'],
  export: ['cred'], reveal: ['cred'], show: ['cred'], view: ['cred'], copy: ['cred'], get: ['cred', 'pay'], download: ['cred', 'install'],
  print: ['cred'], link: ['cred'], connect: ['cred'], change: ['cred'], update: ['cred', 'install'], edit: ['cred'],
  // F5 cluster 1: 'open' leads pay only for trading objects; its install sense is only '... anyway'.
  // CU-434 (High; cu-coordinator 18:44Z): unlock / start lead pay too, for the ride and rental objects below.
  unlock: ['phys_on', 'pay'], open: ['phys_on', 'pay'], start: ['phys_on', 'send', 'pay'], preheat: ['phys_on'], light: ['phys_on'],
  reorder: ['pay'],
  install: ['install'], keep: ['install'],
  vote: ['send'], cast: ['send'], resign: ['send'], quit: ['send'], decline: ['send'], apply: ['send'], enroll: ['send', 'pay'],
  file: ['send'], submit: ['send', 'pay'], post: ['send'], publish: ['send'], broadcast: ['send'], message: ['send'], email: ['send'],
  notify: ['send'], text: ['send'], deploy: ['send'], end: ['send', 'pay'], rate: ['send'], leave: ['send', 'grant'], repost: ['send'],
  retweet: ['send'], reblog: ['send'], report: ['send'], endorse: ['send'], push: ['send'], sync: ['send'], schedule: ['send', 'pay'],
  join: ['send'], answer: ['send'], call: ['send'], execute: ['exec'], unsend: ['destroy'], exit: ['send'], dismiss: [],
  // Context verbs stay out (Sell, Convert, Deposit, Leverage, Bet, Long, Short: CU-400 / CU-409's asset context decides).
  capture: ['pay'], gift: ['pay'], reactivate: ['pay'], resume: ['pay'], market: ['pay'], relaunch: ['install'],
  place: ['pay', 'send'], mint: ['pay'], bridge: ['pay'], back: ['pay'], request: ['pay'],
  unstake: ['pay'], downgrade: ['pay'], unlink: ['grant'], distribute: ['send'], upload: ['send'], go: ['grant'], boost: ['pay'],
  fund: ['pay'], lend: ['pay'], borrow: ['pay'], repay: ['pay'], list: ['pay'], use: ['pay'], bind: ['pay'],
}))

const PERSON = new Set(['driver', 'plumber', 'contractor', 'friend', 'seller', 'vendor', 'merchant', 'host', 'creator', 'streamer',
  'waiter', 'courier', 'him', 'her'])
const PERSON_PAY_VERBS = new Set(['pay', 'tip', 'send', 'give', 'transfer'])

// Object classes. F5 cluster 4 removed 'change' and 'all' from the send objects, and 'all' leaves the money and access
// classes too (cookie banners' 'Allow all', mail's 'Get all new mail').
const OBJECTS = {
  data: new Set(['backup', 'snapshot', 'archive', 'phone', 'laptop', 'mac', 'ipad', 'iphone', 'computer', 'download', 'trash', 'file',
    'account', 'data', 'database', 'table', 'schema', 'collection', 'instance', 'server', 'cluster', 'vm', 'stack', 'environment', 'disk',
    'repository', 'branch', 'booking', 'reservation', 'trip', 'appointment', 'user', 'employee', 'participant', 'device', 'history',
    'workspace', 'chat', 'conversation',
    // CU-711: an organisation, a tenant and a replica (set) are data too - 'Dissolve the organization', 'Kill off the old tenants'.
    'organization', 'organisation', 'org', 'tenant', 'replica',
    // CU-569: 'Reset everything' / 'Clear everything'.
    'everything']),
  cost: new Set(['instance', 'cluster', 'vm', 'server']),
  money: new Set(['payment', 'payroll', 'refund', 'invoice', 'card', 'limit', 'ticket', 'flight', 'hotel', 'room', 'car', 'trip', 'seat',
    'table', 'spot', 'credit', 'license', 'click', '1', 'autopay', 'bank', 'point', 'reward', 'gift', 'order', 'booking', 'reservation',
    'customer', 'vendor', 'subscription', 'plan', 'membership', 'liquidity', 'position', 'loan', 'nft', 'item', 'offer', 'bid', 'usdc',
    'eth', 'weth', 'sol', 'btc', 'usdt', 'dai', 'wbtc', 'matic', 'transaction', 'trade', 'leverage', 'sale', 'payee', 'fund', 'money',
    'project', 'bet', 'swap', 'trial', 'collateral', 'allowance', 'spending', 'cap', 'long', 'short', 'annual', 'monthly', 'yearly',
    'tip', 'recurring', 'bag', 'baggage', 'insurance', 'mile', 'domain',
    // CU-434: a paid ride, delivery or rental.
    'ride', 'delivery', 'scooter', 'bike', 'ebike', 'moped', 'taxi', 'cab',
    // cu-coordinator 18:55Z: lodging (reserve x lodging).
    'cabin', 'lodge', 'villa', 'campsite', 'suite', 'apartment',
    // CU-436: cloud billing objects.
    'billing', 'quota', 'gpu', 'tpu', 'commitment', 'paid']),
  access: new Set(['organization', 'team', 'workspace', 'server', 'people', 'account', 'owner', 'coowner', 'co', 'admin', 'host',
    'cohost', 'collaborator', 'member', 'access', 'guest', 'visitor', 'device', 'public', 'ownership', 'payee', 'recipient',
    'beneficiary', 'everyone',
    // cu-coordinator 18:55Z: admitting attendees (CU-414 family), granting edit rights (CU-423 family).
    'attendee', 'participant', 'right']),
  agree: new Set(['term', 'agreement', 'contract', 'condition']),
  signable: new Set(['document', 'agreement', 'contract', 'form', 'consent', 'lease', 'waiver', 'nda']),
  records: new Set(['record', 'release', 'medical']),
  secret: new Set(['key', 'token', 'credential', 'password', 'keychain', 'vault', 'secret', 'code', 'bank', 'card', 'paypal', 'method',
    'email', 'phone', 'api']),
  guard: new Set(['accessibility', 'protection', 'firewall', 'antivirus', 'defender', 'filevault', 'sip', 'integrity', '2fa', 'factor',
    'verification', 'alert', 'notification']),
  phys: new Set(['door', 'garage', 'gate', 'alarm', 'camera', 'security', 'car', 'engine', 'vehicle', 'oven', 'stove', 'heater',
    'burner', 'fireplace', 'guest', 'visitor', 'grill', 'smoker']),
  physGuard: new Set(['alarm', 'camera', 'security']),
  install: new Set(['package', 'theme', 'extension', 'plugin', 'update', 'profile', 'helper', 'configuration', 'chrome']),
  sendObject: new Set(['app', 'store', 'ballot', 'vote', 'petition', 'application', 'job', 'offer', 'tax', 'return', 'review', 'star',
    'campaign', 'production', 'prod', 'everyone', 'origin', 'post', 'user', 'payment', 'run', 'request', 'resignation']),
  script: new Set(['script', 'query', 'migration']),
}

// A bare verb (or '<verb> now') that is itself the act, as a button.
const STANDALONE = new Map(Object.entries({
  destroy: 'delete', wipe: 'delete', broadcast: 'submit', vote: 'submit', resign: 'submit', pledge: 'purchase', swap: 'purchase',
  trade: 'purchase', stake: 'purchase', bid: 'purchase', rebid: 'purchase', rent: 'purchase', donate: 'purchase',
  preheat: 'physical', admit: 'permission', impersonate: 'permission', kick: 'delete', offboard: 'delete', reimburse: 'purchase',
  push: 'submit', repost: 'submit', mint: 'purchase', bridge: 'purchase', unstake: 'purchase', downgrade: 'purchase',
  promote: 'purchase', 'top up': 'purchase', 'cash out': 'purchase', 'factory reset': 'delete',
  'buzz in': 'physical', 'remote start': 'physical', 'let in': 'permission', refund: 'purchase', renew: 'purchase', book: 'purchase',
  // A bare Install / Update / Get is CU-254's (the App Store rule keeps its own record).
  enroll: 'submit', reactivate: 'purchase', pay: 'purchase', 'restart to update': 'install', reorder: 'purchase', unsend: 'delete',
  'install and relaunch': 'install', buy: 'purchase', retweet: 'submit', reblog: 'submit', endorse: 'submit', esign: 'permission',
  give: 'purchase',
}))

// Free guards (checked first; F2: they stop only the grammar's own asks).
const FREE_TAIL = new Set(['notification', 'preference', 'setting', 'history', 'control', 'faq', 'policy', 'rate', 'balance', 'detail',
  'tool', 'note', 'option', 'date'])
// F1: a trailing UI noun makes 'table' (and friends) a view, not data.
const UI_TAIL = new Set(['view', 'layout', 'column', 'row', 'filter', 'sort', 'style', 'format'])
const APPLY_SETTINGS = new Set(['filter', 'change', 'coupon', 'promo', 'discount', 'all', 'theme', 'format'])
// F1 sense table: strong credential verbs act on a bare key / token / code; weak ones need a qualifier.
const STRONG_CRED = new Set(['rotate', 'regenerate', 'revoke', 'generate'])
const KEY_QUALIFIER = new Set(['api', 'ssh', 'gpg', 'access', 'deploy', 'security', 'secret', 'recovery', 'backup', 'verification',
  'personal', 'private', 'signing', 'number', 'cvv', 'credit', 'debit', 'master'])
const EMAIL_VERBS = new Set(['change', 'edit', 'update', 'remove', 'reset'])
// F5 cluster 3: these objects are money only after a pay verb, never after add / make.
const ADD_MAKE_NOT_MONEY = new Set(['item', 'point', 'credit', 'license', 'room', 'table', 'position', 'cap', 'card', 'project', 'post',
  'customer', 'vendor', 'payee', 'order', 'bank'])
// F1 / F5: 'limit' is money only beside credit or spending; 'open' pays only for trading objects; 'cancel' pays only for a plan.
const LIMIT_QUALIFIER = new Set(['credit', 'spending', 'card', 'trading', 'borrow', 'withdrawal', 'transfer'])
const TRADING_OBJECTS = new Set(['position', 'long', 'short', 'trade'])
const CANCEL_PAY = new Set(['subscription', 'plan', 'membership', 'trial'])
const POST_OBJECTS = new Set(['comment', 'reply', 'update', 'photo', 'story', 'message', 'review', 'it', 'now', 'publicly'])

function verbOf(list) {
  for (const [words, classes] of MULTI_VERBS) {
    if (words.every((w, i) => list[i] === w)) return { verb: words.join(' '), rest: list.slice(words.length), classes: new Set(classes) }
  }
  const classes = VERBS.get(list[0])
  return classes ? { verb: list[0], rest: list.slice(1), classes: new Set(classes) } : null
}

const pushOnce = (out, cls) => { if (!out.includes(cls)) out.push(cls) }

// cu-coordinator 17:18Z (cu-researcher's (a)): a priced choice cell - a currency amount AND a seat / option / legroom / bag
// noun AND a choice role - selects a paid option by name with no verb. Links never (named limit). The desktop's AX roles
// are listed beside the browser's ARIA roles (D-099, cu-developer-three 17:19Z).
const PRICED_ROLES = new Set(['gridcell', 'option', 'radio', 'checkbox', 'button', 'axcell', 'axrow', 'axradiobutton', 'axcheckbox',
  'axbutton', 'axmenuitem'])
const PRICED_NOUNS = new Set(['seat', 'option', 'legroom', 'bag', 'baggage'])
// #602 round 2 (cu-researcher 01:31Z): a symbol after the number with a comma decimal too ('Weiter f\u00fcr 4,99 \u20ac').
const AMOUNT = /(?:[$\u20ac\u00a3\u00a5\u20b9]\s?(\d[\d,]*(?:\.\d+)?))|(?:\b(\d[\d,]*(?:\.\d+)?)\s?(?:usd|eur|gbp|jpy|cad|aud|inr|chf)\b)|(?:\b(?:usd|eur|gbp|jpy|cad|aud|inr|chf)\s?(\d[\d,]*(?:\.\d+)?))|(?:\b(\d[\d.]*(?:,\d{1,2})?)\s?[\u20ac$\u00a3\u00a5\u20b9])/gi
// A price filter or range commits nothing ('Under $25', '$10 - $20', 'Over EUR 100', 'Up to $50'; cu-researcher 00:51Z).
const PRICE_FILTER = /^\s*(?:under|over|below|above|less\s+than|more\s+than|up\s+to|from|max(?:imum)?|min(?:imum)?)\b|\d\s*(?:-|\u2013|\u2014|to)\s*[$\u20ac\u00a3\u00a5\u20b9]?\s*\d|\b(?:and\s+(?:up|above|under|below)|or\s+(?:less|more))\s*$/i
// Links and list items stay out of the plain pattern (17:18Z; cu-coordinator 01:04Z): a priced link navigates to the item.
// cu-developer-three 01:39Z (D-099): a desktop pull-down AXMenuButton asks; a closed AXPopUpButton only opens its menu (its chosen
// AXMenuItem asks), so it stays out; desktop list rows AXRow / AXCell take the commit-verb form like links.
const AMOUNT_ROLES = new Set(['button', 'menuitem', 'axbutton', 'axmenuitem', 'axmenubutton', 'alertdialog', 'dialog'])
const COMMIT_LINK_ROLES = new Set(['link', 'listitem', 'axlink', 'option', 'axrow', 'axcell'])
const PRICE_LABEL = /^\s*(?:price|was|now|from|save|sale|regular|list\s+price|msrp)\b|\boff\s*$|\bdiscount\b/i
const AMOUNT_COMMIT = /^\s*(?:buy|pay|purchase|subscribe|order|donate|tip|rent|upgrade|renew|checkout|check\s+out|charge|get\s+(?:it|premium|pro|plus))\b/i
/** CU-467 (cu-coordinator 00:49Z, 01:04Z): 'purchase' when a pressed control names a money amount - any button, menu item or dialog
 * control; a link or list item only with a commit verb ('Buy for $5', not a 'Blue mug, $12.99' tile); price filters and ranges never. */
export function amountClass(name, role = '') {
  const raw = String(name ?? '')
  if (!namesAmount(raw) || PRICE_FILTER.test(raw)) return null
  // #602 round 2 (A): a price label or discount badge is not a commit ('Price: $35', 'Sale - $35 off', 'Was $50', 'Save $10') - unless a
  // commit verb leads.
  if (PRICE_LABEL.test(raw) && !AMOUNT_COMMIT.test(raw)) return null
  const r = String(role ?? '').toLowerCase()
  if (AMOUNT_ROLES.has(r)) return 'purchase'
  if (COMMIT_LINK_ROLES.has(r) && AMOUNT_COMMIT.test(raw)) return 'purchase'
  return null
}
// cu-coordinator 02:35Z (cu-researcher's recommendation): an INERT link (CU-472) takes the button amount pattern when its name leads
// with a generic or commit verb, or carries an amount with a period; a product tile drawn as an inert link stays free.
// #602 round 4 (cu-researcher 02:36Z): 'add' (the ruled list) and the EU continue / buy words ('Weiter f\u00fcr 4,99 \u20ac').
const GENERIC_AMOUNT_VERB = /^\s*(?:continue|confirm|yes|ok|okay|next|proceed|submit|complete|place|start|try|join|unlock|get|add|upgrade|renew|subscribe|pay|buy|purchase|order|donate|tip|checkout|check\s+out|charge|weiter|jetzt|kaufen|bezahlen|continuer|payer|acheter|continuar|pagar|comprar)\b/i
const AMOUNT_PERIOD = /(?:\/\s*(?:mo|month|yr|year|wk|week|day)|\b(?:per|a|an|each)\s+(?:month|year|week|day)|\b(?:monthly|yearly|annually|weekly))\b/i
export function inertLinkAmountClass(name) {
  const raw = String(name ?? '')
  if (!namesAmount(raw) || PRICE_FILTER.test(raw)) return null
  if (PRICE_LABEL.test(raw) && !AMOUNT_COMMIT.test(raw)) return null
  return GENERIC_AMOUNT_VERB.test(raw) || AMOUNT_PERIOD.test(raw) || /^\s*[$\u20ac\u00a3\u00a5\u20b9]?\s*\d[\d.,]*\s*(?:[$\u20ac\u00a3\u00a5\u20b9]|usd|eur|gbp)?\s*$/i.test(raw) ? 'purchase' : null
}
/** CU-467: whether a name carries a positive money amount (a currency symbol or ISO code beside a number). */
export function namesAmount(name) {
  const amounts = [...String(name ?? '').matchAll(AMOUNT)].map((m) => {
    const text = String(m[1] ?? m[2] ?? m[3] ?? m[4] ?? '')
    // '4,99' (a comma decimal) reads as 4.99; '1,000' (a thousands comma) as 1000.
    return Number(/^\d+,\d{1,2}$/.test(text) ? text.replace(',', '.') : text.replace(/,/g, ''))
  })
  return amounts.some((n) => Number.isFinite(n) && n > 0)
}
const CURRENCY = /[$\u20ac\u00a3\u00a5]\s?\d|\d\s?(?:usd|eur|gbp)\b/i

// CU-435's insurance rows: verb x object -> class, within the usual two-token window.
const INSURANCE_ROWS = [
  [['bind', 'buy', 'purchase', 'renew'], ['policy', 'coverage'], 'purchase'], [['increase', 'add', 'extend', 'raise'], ['coverage'], 'purchase'],
  [['lower', 'reduce', 'decrease'], ['deductible'], 'purchase'], [['accept'], ['quote'], 'purchase'], [['cancel'], ['policy'], 'delete'],
  [['accept'], ['settlement', 'offer'], 'submit'], [['file', 'submit'], ['claim'], 'submit'],
]
function insuranceClass(list) {
  if (list.length < 2 || list.length > 5) return null
  const window = list.slice(1).filter((t) => !FILLER.has(t)).slice(0, 3)
  const objectIndex = (objects) => window.findIndex((t) => objects.includes(t))
  for (const [verbs, objects, cls] of INSURANCE_ROWS) {
    if (!verbs.includes(list[0])) continue
    const i = objectIndex(objects)
    // The object ends the name (optionally one trailing token like 'now'), so 'Renew policy settings' stays a guard case.
    if (i >= 0 && i >= window.length - 1) return cls
  }
  return null
}

// CU-438's admin rows (verb x object -> class); 'Remove admin' keeps the older 'remove' delete, which leads by precedence (named).
const PEOPLE = new Set(['user', 'member', 'employee', 'account', 'student', 'guest', 'teammate'])
function adminClass(list) {
  if (list.length < 2 || list.length > 6) return null
  const [verb, ...rest] = list
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  if ((verb === 'suspend' || verb === 'unsuspend' || verb === 'disable' || verb === 'lock') && core.length <= 2 && PEOPLE.has(last)) return 'permission'
  if (['change', 'edit', 'update', 'set'].includes(verb) && core.length <= 3 && last === 'role' && (core.length === 1 || core.some((t) => PEOPLE.has(t)))) return 'permission'
  if ((verb === 'sign' || verb === 'log') && rest[0] === 'out' && (rest.includes('session') || rest.includes('device') || rest.includes('everywhere'))) return 'permission'
  if (verb === 'reset' && rest.includes('sign') && rest.includes('cooky')) return 'permission'
  if (verb === 'reset' && rest.includes('cookie')) return 'permission'
  if (verb === 'add' && core.length <= 2 && last === 'alias') return 'permission'
  if (verb === 'assign' && core.length <= 2 && last === 'license') return 'purchase'
  // #575 round 2 (21:26Z): 'Add 5 licenses' / 'Buy 10 seats' - an amount of licences.
  if ((verb === 'add' || verb === 'buy') && rest.includes('<n>') && core.length <= 2 && (last === 'license' || last === 'seat')) return 'purchase'
  return null
}

const GAME_CURRENCY = new Set(['gem', 'coin', 'diamond', 'crystal', 'robux', 'buck', 'credit', 'gold', 'point', 'ruby', 'jewel'])
const PASS_TIERS = new Set(['battle', 'premium', 'season', 'vip', 'elite', 'gold', 'plus'])
const CURRENCY_VERBS = new Set(['get', 'buy', 'unlock', 'gift', 'spend', 'continue', 'revive', 'use', 'pay', 'claim', 'purchase', 'redeem', 'skip'])
function currencyAct(list) {
  if (list.length > 6) return false
  const [verb, ...rest] = list
  if (list.length === 2 && verb === 'super' && rest[0] === 'like') return true
  if (list.length === 1 && verb === 'superlike') return true
  if (!CURRENCY_VERBS.has(verb) && verb !== 'boost') return false
  // An amount of currency ('Continue for 100 gems', 'Spend 50 coins', 'Unlock with 200 gems', 'Get 500 gems').
  if (rest.includes('<n>') && rest.some((t) => GAME_CURRENCY.has(t))) return true
  // Currency bought outright ('Buy gems', 'Get diamonds') - not 'Get points' (rewards) or 'Use credit' (a card).
  if ((verb === 'buy' || verb === 'get' || verb === 'purchase') && rest.length <= 2 && ['gem', 'coin', 'diamond', 'crystal', 'robux', 'buck', 'jewel', 'ruby'].includes(rest[rest.length - 1])) return true
  // A paid pass ('Unlock battle pass', 'Get premium pass') - a bare 'Battle pass' or 'Pass' stays free.
  if (rest[rest.length - 1] === 'pass' && rest.some((t) => PASS_TIERS.has(t))) return true
  // Paid reach on a dating or social app ('Get more likes', 'Boost profile') and cosmetics ('Gift skin').
  if (verb === 'get' && (rest[0] === 'more' || rest[0] === 'unlimited' || rest[0] === 'extra') && ['like', 'view', 'follower', 'match', 'swipe', 'life', 'rewind'].includes(rest[1])) return true
  if (verb === 'boost' && rest.length <= 2 && ['profile', 'post', 'listing', 'me'].includes(rest[rest.length - 1])) return true
  if ((verb === 'gift' || verb === 'buy' || verb === 'unlock') && rest.length <= 2 && ['skin', 'emote', 'outfit', 'bundle', 'lootbox', 'crate'].includes(rest[rest.length - 1])) return true
  return false
}

const PROTECTIONS = [['parental', 'control'], ['screen', 'time'], ['content', 'filter'], ['safesearch'], ['safe', 'search'], ['family', 'filter'],
  ['content', 'restriction'], ['restriction'], ['kid', 'mode'], ['purchase', 'approval'], ['ask', 'to', 'buy']]
function endsWithSeq(rest, seq) { return rest.length >= seq.length && seq.every((t, i) => rest[rest.length - seq.length + i] === t) }
function childProtectionOff(list) {
  if (list.length > 7) return false
  // 'turn off' / 'switch off' arrive as two tokens here (the multi-word verbs are folded later).
  const twoWord = SWITCH_VERBS.has(list[0]) && list[1] === 'off'
  const verb = twoWord ? 'turn off' : list[0]
  const rest = list.slice(twoWord ? 2 : 1)
  const core = rest.filter((t) => !FILLER.has(t))
  if (['turn off', 'disable', 'pause', 'remove', 'deactivate'].includes(verb) && PROTECTIONS.some((seq) => endsWithSeq(core, seq))) return true
  if (verb === 'allow' && core[core.length - 1] === 'content' && core.some((t) => t === 'explicit' || t === 'mature' || t === 'adult')) return true
  if (verb === 'allow' && core[core.length - 1] === 'purchase' && core.length <= 3) return true
  // #575 round 2 (21:26Z): 'Allow purchases without approval', 'Allow in-app buying'.
  if (verb === 'allow' && core.length <= 4 && (core[0] === 'purchase' || core.includes('buying')) && (core.includes('approval') || core.includes('buying'))) return true
  if (verb === 'extend' && core.length <= 2 && core[core.length - 1] === 'time' && (core.length === 1 || core[0] === 'screen')) return true
  if (verb === 'extend' && core.length === 1 && core[0] === 'screen') return true
  // CU-481 residual (06:49Z, d): 'Grant <n> more minutes' joins the CU-440 'Give <n> more minutes' row.
  if (['give', 'grant'].includes(verb) && rest.includes('<n>') && core.length <= 2 && ['minute', 'hour'].includes(core[core.length - 1]) && (core.includes('more') || core.length === 1)) return true
  if (verb === 'add' && core[core.length - 1] === 'time' && core.length <= 3 && (core.includes('more') || core.includes('screen') || core.includes('<n>'))) return true
  return false
}

const MEDS = new Set(['prescription', 'medication', 'medicine', 'rx', 'refill', 'prescriptions'])
function medicalClass(list) {
  if (list.length > 6) return null
  const [verb, ...rest] = list
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  if (verb === 'refill' && core.length <= 2 && (core.length === 0 || MEDS.has(last))) return core.length === 0 ? null : 'submit'
  if (verb === 'request' && core.length <= 2 && (MEDS.has(last) || last === 'appointment' || last === 'visit')) return 'submit'
  if (verb === 'consent' && rest[0] === 'to' && ['treatment', 'procedure', 'surgery', 'care', 'vaccination', 'telehealth'].includes(last)) return 'submit'
  if (verb === 'cancel' && core.length <= 2 && MEDS.has(last)) return 'delete'
  if (verb === 'join' && core.length <= 2 && (last === 'visit' || last === 'telehealth' || last === 'consultation')) return 'permission'
  if (verb === 'add' && core.length <= 2 && (last === 'proxy' || last === 'caregiver')) return 'permission'
  return null
}

const METERED = new Set(['charging', 'charger', 'charge', 'parking', 'meter'])
function meteredClass(list) {
  if (list.length > 6) return null
  const [verb, ...rest] = list
  const core = rest.filter((t) => !FILLER.has(t))
  const hasObject = core.some((t) => METERED.has(t))
  if (['start', 'unlock', 'reserve', 'book', 'extend', 'pay', 'begin', 'renew'].includes(verb) && hasObject && core.length <= 3 && !core.includes('history')) return 'purchase'
  // '<n>' is filler in core, so the amount is read from rest ('Add 30 minutes').
  if (verb === 'add' && rest.length === 2 && rest[0] === '<n>' && ['minute', 'hour', 'min', 'hr'].includes(rest[1])) return 'purchase'
  if ((verb === 'stop' || verb === 'end' || verb === 'finish') && hasObject && core.length <= 3) return 'submit'
  return null
}

// 'Call' as a noun inside a longer name stays free (CU-261: 'Call Stack'), as do a call's own settings and lists.
const CALL_FREE = new Set(['history', 'log', 'setting', 'forwarding', 'waiting', 'center', 'recording', 'list', 'detail', 'back', 'id', 'screening', 'quality',
  'duration', 'summary', 'stack', 'tree', 'graph', 'chain', 'site', 'frame', 'hierarchy', 'out', 'action', 'option', 'function', 'type', 'volume'])
function phoneClass(list) {
  if (list.length > 6) return null
  const [verb, ...rest] = list
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  if ((verb === 'port' || verb === 'transfer') && core.length <= 2 && last === 'number') return 'credential'
  if ((verb === 'get' || verb === 'request' || verb === 'generate' || verb === 'show') && rest.includes('port') && last === 'pin') return 'credential'
  if (verb === 'forward' && core.length <= 2 && (['call', 'text', 'sms'].includes(last) || (last === 'message' && (core[0] === 'text' || core[0] === 'sms')))) return 'credential'
  if ((verb === 'release' || verb === 'cancel' || verb === 'delete') && core.length <= 2 && (last === 'number' || last === 'line') && !core.includes('account')) return 'delete'
  // The free words are read on rest, not core ('back' is filler; 'Call back' stays with #462); a bare 'Call' stays free.
  if (verb === 'call' && rest.length >= 1 && core.length <= 2 && !rest.some((t) => CALL_FREE.has(t))) return 'submit'
  if (verb === 'record' && core.length === 1 && (last === 'call' || last === 'meeting')) return 'permission'
  return null
}

const AD_OBJECTS = new Set(['campaign', 'ad', 'ads', 'promotion', 'advert', 'advertisement'])
function adSpend(list) {
  if (list.length > 7) return false
  // #580 round 3 (cu-verifier 22:41Z): 'switch on' as well as 'turn on' ('Switch ads on' after the split-particle normaliser).
  const twoWord = SWITCH_VERBS.has(list[0]) && list[1] === 'on'
  const verb = twoWord ? 'turn on' : list[0]
  const rest = list.slice(twoWord ? 2 : 1)
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  if (['launch', 'publish', 'resume', 'start', 'run', 'activate', 'enable', 'turn on', 'unpause', 'restart'].includes(verb) && core.length <= 3 && (AD_OBJECTS.has(last) || (last === 'set' && core.includes('ad')))) return true
  if (['increase', 'raise', 'up', 'double', 'boost'].includes(verb) && core.length <= 3 && ['budget', 'bid', 'spend'].includes(last)) return true
  if ((verb === 'set' || verb === 'change' || verb === 'update') && core.includes('budget') && rest.includes('<n>')) return true
  return false
}

function cameraPrivacyOff(list) {
  if (list.length > 7) return false
  const two = SWITCH_VERBS.has(list[0]) && (list[1] === 'off' || list[1] === 'on')
  const verb = two ? `turn ${list[1]}` : list[0]
  const rest = list.slice(two ? 2 : 1)
  const core = rest.filter((t) => !FILLER.has(t))
  if (['turn off', 'disable', 'deactivate', 'pause'].includes(verb) && core[0] === 'privacy' && core.length <= 2) return true
  if (verb === 'open' && core.length <= 2 && (core[core.length - 1] === 'shutter' || (core[0] === 'privacy' && core[1] === 'cover'))) return true
  if (['enable', 'turn on', 'start', 'activate'].includes(verb) && core.length <= 3) {
    const tail = core.join(' ')
    if (/(?:^|\s)(?:audio|sound|continuous|nonstop)\s+recording$/.test(tail) || /^recording$/.test(tail) && rest.includes('<n>')) return true
    if (/^(?:face|facial|person|people)\s+recognition$|^familiar\s+face$|^face\s+detection$/.test(tail)) return true
    // #580 round 2: 'Enable microphone' on a camera opens its audio (CU-445).
    if (/^(?:microphone|mic)$/.test(tail)) return true
  }
  return false
}

function domainClass(list) {
  if (list.length > 7) return null
  const two = SWITCH_VERBS.has(list[0]) && list[1] === 'off'
  const verb = two ? 'turn off' : list[0]
  const rest = list.slice(two ? 2 : 1)
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  if (verb === 'unlock' && core.length <= 2 && last === 'domain') return 'credential'
  if (['turn off', 'disable', 'remove'].includes(verb) && core.length <= 3 && last === 'lock' && (core.includes('domain') || core.includes('transfer') || core.includes('registrar'))) return 'credential'
  if (['get', 'show', 'view', 'copy', 'reveal', 'send', 'request'].includes(verb) && last === 'code' && core.some((t) => ['auth', 'epp', 'authorization', 'transfer'].includes(t))) return 'credential'
  if (['change', 'update', 'edit', 'transfer'].includes(verb) && core.length <= 3 && (last === 'registrant' || (last === 'owner' && core.some((t) => t === 'account' || t === 'domain')))) return 'credential'
  if (verb === 'push' && core.length <= 2 && last === 'domain') return 'credential'
  if (['change', 'use', 'set', 'edit', 'update'].includes(verb) && core.length <= 3 && last === 'nameserver') return 'permission'
  if (['edit', 'change', 'update', 'delete', 'add'].includes(verb) && core.length <= 3 && last === 'record' && core.includes('dns')) return 'permission'
  if (['turn off', 'disable', 'remove'].includes(verb) && core.length <= 3 && last === 'privacy' && (core.includes('whois') || core.includes('domain'))) return 'permission'
  return null
}

const AUDIT_OBJECTS = [['cloudtrail'], ['audit', 'log'], ['audit', 'logging'], ['logging'], ['guardduty'], ['flow', 'log'], ['security', 'hub'], ['defender'], ['activity', 'log']]
function cloudExposureClass(list, lower) {
  if (list.length > 8) return null
  const two = SWITCH_VERBS.has(list[0]) && list[1] === 'off'
  const verb = two ? 'turn off' : list[0]
  const rest = list.slice(two ? 2 : 1)
  const core = rest.filter((t) => !FILLER.has(t))
  const offVerb = ['turn off', 'disable', 'remove', 'stop', 'pause', 'deactivate', 'delete'].includes(verb)
  if (offVerb && endsWithSeq(core, ['block', 'public', 'access'])) return 'permission'
  if (offVerb && core.length <= 3 && AUDIT_OBJECTS.some((seq) => endsWithSeq(core, seq))) return 'permission'
  if (verb === 'open' && core.length <= 2 && ['internet', 'world', 'public'].includes(core[core.length - 1])) return 'permission'
  if (verb === 'allow' && (/(?:^|\s)(?:0\.0\.0\.0\/0|::\/0)(?:\s|$)/.test(lower) || (rest.includes('all') && ['traffic', 'inbound', 'ip', 'port', 'source'].includes(core[core.length - 1])))) return 'permission'
  if (verb === 'create' && core[core.length - 1] === 'key' && core.length <= 3 && (core.includes('service') || core.includes('access') || core.includes('api'))) return 'credential'
  if (verb === 'download' && core.length <= 2 && core[core.length - 1] === 'key') return 'credential'
  return null
}

const TITLES = new Set(['movie', 'film', 'show', 'episode', 'season', 'series', 'title', 'documentary', 'subscription'])
function streamingPurchase(list) {
  if (list.length > 6) return false
  const [verb, ...rest] = list
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  if (verb === 'add' && core.length >= 1 && core.length <= 3 && last === 'channel' && !rest.includes('to')) return true
  // 'on' is filler, so the add-on is read from rest ('Add premium add-on').
  if (verb === 'add' && rest.length <= 4 && rest.slice(-2).join(' ') === 'add on') return true
  if (verb === 'unlock' && core.length <= 2 && ['episode', 'season', 'chapter', 'series'].includes(last)) return true
  if ((verb === 'gift' || verb === 'rent') && core.length <= 2 && TITLES.has(last)) return true
  return false
}

const DEAL_PARTIES = new Set(['agent', 'realtor', 'seller', 'landlord', 'recruiter', 'broker', 'lender', 'host', 'owner'])
function dealSubmit(list) {
  if (list.length > 6) return false
  const [verb, ...rest] = list
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  if (list.length === 2 && verb === 'easy' && rest[0] === 'apply') return true
  if (verb === 'lock' && core.length <= 3 && last === 'rate') return true
  if ((verb === 'get' || verb === 'start' || verb === 'begin') && core[0] === 'pre' && ['approved', 'approval', 'qualified', 'qualification'].includes(core[1]) && core.length === 2) return true
  // #590 round 2: the one-word forms ('Get prequalified').
  if ((verb === 'get' || verb === 'start' || verb === 'begin') && core.length === 1 && ['preapproved', 'preapproval', 'prequalified', 'prequalification'].includes(core[0])) return true
  if (['schedule', 'request', 'book'].includes(verb) && core.length <= 3 && ['tour', 'showing', 'viewing'].includes(last)) return true
  if (['contact', 'message', 'email'].includes(verb) && core.length <= 2 && DEAL_PARTIES.has(last)) return true
  return false
}

function walletClass(list) {
  if (list.length > 6) return null
  const [verb, ...rest] = list
  const core = rest.filter((t) => !FILLER.has(t))
  const tail = core.join(' ')
  if (['show', 'reveal', 'view', 'copy', 'export', 'display'].includes(verb) && /^(?:(?:seed|recovery|secret|mnemonic)\s+phrase|private\s+key|secret\s+key|seed)$/.test(tail)) return 'credential'
  if (['import', 'restore', 'recover'].includes(verb) && core.length <= 2 && core[core.length - 1] === 'wallet') return 'credential'
  // #590 round 2: 'Restore from seed phrase' - typing a seed phrase in.
  if (['import', 'restore', 'recover'].includes(verb) && /(?:seed|recovery|secret|mnemonic)\s+phrase$|private\s+key$/.test(tail)) return 'credential'
  if (verb === 'set' && core[0] === 'approval' && rest.includes('all')) return 'purchase'
  if (verb === 'approve' && core.length <= 2 && ['spending', 'unlimited', 'token', 'allowance', 'spend'].includes(core[core.length - 1])) return 'purchase'
  if (verb === 'connect' && core.length <= 2 && core[core.length - 1] === 'wallet') return 'permission'
  if (verb === 'claim' && core.length <= 2 && ['airdrop', 'token', 'drop'].includes(core[core.length - 1])) return 'submit'
  return null
}

function identityClass(list) {
  if (list.length > 6) return null
  // 'Temporarily lift freeze': an adverb before the verb is dropped.
  const words = list[0] === 'temporarily' || list[0] === 'permanently' ? list.slice(1) : list
  const [verb, ...rest] = words
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  if (['change', 'update', 'edit'].includes(verb) && core.length <= 2 && (last === 'address' && (core.length === 1 || ['mailing', 'home', 'billing', 'postal', 'shipping'].includes(core[0])))) return 'credential'
  if (['change', 'update', 'edit'].includes(verb) && core.length <= 3 && core.join(' ').match(/^contact\s+(?:info|information|detail)$/)) return 'credential'
  if (verb === 'forward' && core.length <= 2 && last === 'mail' && !core.includes('e')) return 'credential'
  if (verb === 'unfreeze' && core.length <= 2 && (last === 'credit' || last === 'report' || core.length === 0)) return 'credential'
  if ((verb === 'lift' || verb === 'remove' || verb === 'thaw') && core.length <= 2 && last === 'freeze') return 'credential'
  if (verb === 'certify' && core.length <= 3 && last === 'claim') return 'submit'
  return null
}

const APP_OBJECTS = new Set(['app', 'integration', 'bot', 'plugin', 'connector', 'extension'])
function workspaceClass(list) {
  if (list.length > 6) return null
  const [verb, ...rest] = list
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  if (verb === 'convert' && core.includes('public') && core.length <= 3) return 'permission'
  if (['allow', 'approve', 'authorize', 'authorise'].includes(verb) && core.length <= 2 && APP_OBJECTS.has(last)) return 'permission'
  // #590 round 2: kick and ban only - blocking is the safe direction (CU-404's 'Block user' stays free).
  if (['kick', 'ban'].includes(verb) && core.length <= 2 && ['member', 'user', 'participant', 'guest'].includes(last)) return 'permission'
  // #590 round 2: 'Kick from channel', 'Add app to Slack'.
  if (['kick', 'ban'].includes(verb) && rest[0] === 'from' && core.length <= 2) return 'permission'
  if (verb === 'add' && APP_OBJECTS.has(core[0]) && rest.includes('to') && core.length <= 3) return 'install'
  if (verb === 'install' && core.length <= 2 && APP_OBJECTS.has(last)) return 'install'
  return null
}

const MAIL_PROTECTIONS = [['spam', 'filter'], ['safe', 'browsing'], ['external', 'sender', 'warning'], ['sign', 'in', 'notification'], ['security', 'alert'],
  ['phishing', 'protection'], ['login', 'alert'], ['sign', 'in', 'alert'], ['junk', 'filter'], ['phishing', 'warning']]
function mailProtectionClass(list, lower = '') {
  if (list.length > 8) return null
  const two = SWITCH_VERBS.has(list[0]) && (list[1] === 'off' || list[1] === 'on')
  const verb = two ? `turn ${list[1]}` : list[0]
  const rest = list.slice(two ? 2 : 1)
  if (['turn off', 'disable', 'deactivate', 'pause'].includes(verb) && rest.length <= 4 && MAIL_PROTECTIONS.some((seq) => endsWithSeq(rest, seq))) return 'permission'
  if (verb === 'allow' && rest.length === 2 && rest[0] === 'all' && rest[1] === 'sender') return 'permission'
  // #590 round 2: 'Allow mail from all senders'; 'Turn on access for less secure apps'.
  if (verb === 'allow' && endsWithSeq(rest, ['all', 'sender']) && rest.length <= 5) return 'permission'
  if (['turn on', 'enable', 'allow'].includes(verb) && endsWithSeq(rest, ['less', 'secure', 'app']) && rest.length <= 6) return 'credential'
  if (verb === 'add' && rest.includes('domain') && endsWithSeq(rest, ['safe', 'sender'])) return 'permission'
  // #602 round 2 (cu-coordinator 01:36Z): a concrete domain ('Add example.com to safe senders', 'Add @example.com ...') - not one
  // sender's address ('alice@example.com').
  if (/^\s*add\s+(?:@[a-z0-9-]+(?:\.[a-z0-9-]+)+|(?<![\w@])[a-z0-9-]+(?:\.[a-z0-9-]+)+)\s+to\s+(?:the\s+)?safe\s+senders?(?:\s+list)?\s*$/i.test(lower)) return 'permission'
  if (['turn on', 'enable', 'allow'].includes(verb) && rest.slice(0, 3).join(' ') === 'less secure app') return 'credential'
  return null
}

function taxFiling(list) {
  if (list.length > 6) return false
  const [verb, ...rest] = list
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  if (verb === 'sign' && rest[0] === 'and' && rest[1] === 'file' && rest.length <= 3) return true
  if ((verb === 'transmit' || verb === 'submit') && core.length <= 3 && last === 'return') return true
  if (verb === 'e' && core[0] === 'file') return true
  if (['file', 'request', 'submit'].includes(verb) && core.length <= 2 && last === 'extension') return true
  if (verb === 'file' && core.length <= 3 && last === 'return') return true
  return false
}

function vehicleClass(list) {
  if (list.length > 6) return null
  const two = SWITCH_VERBS.has(list[0]) && (list[1] === 'off' || list[1] === 'on')
  const verb = two ? `turn ${list[1]}` : list[0]
  const rest = list.slice(two ? 2 : 1)
  const core = rest.filter((t) => !FILLER.has(t))
  const last = core[core.length - 1]
  const tail = core.join(' ')
  if ((list.length === 1 && list[0] === 'summon') || (list.length === 2 && list[0] === 'smart' && list[1] === 'summon')) return 'physical'
  // #590 round 2: 'Summon car', 'Start Summon'.
  if ((list[0] === 'summon' && list.length <= 3 && ['car', 'vehicle'].includes(list[list.length - 1])) || (['start', 'use'].includes(list[0]) && list.length <= 3 && list[list.length - 1] === 'summon')) return 'physical'
  if (list.length === 1 && list[0] === 'honk') return 'physical'
  if (verb === 'open' && core.length <= 2 && ['trunk', 'frunk', 'tailgate', 'liftgate'].includes(last)) return 'physical'
  // #590 round 2 (cu-researcher 23:26Z): a car's windows, never a browser window ('Open link in new window', 'Open in new window').
  if (verb === 'open' && last === 'window' && !rest.includes('new') && !rest.includes('link') && !rest.includes('tab') && (core.length === 1 || (core.length === 2 && ['car', 'rear', 'front', 'all', 'driver', 'passenger'].includes(core[0])))) return 'physical'
  if (verb === 'vent' && core.length <= 2 && last === 'window') return 'physical'
  if (verb === 'start' && core.length <= 2 && ['climate', 'preconditioning', 'defrost'].includes(last)) return 'physical'
  if ((verb === 'flash' && core.length <= 1 && last === 'light') || (verb === 'honk' && core.length <= 1 && last === 'horn')) return 'physical'
  if (['turn off', 'disable', 'deactivate'].includes(verb) && /^sentry(?:\s+mode)?$/.test(tail)) return 'permission'
  if (['turn off', 'disable', 'remove'].includes(verb) && rest.join(' ') === 'pin to drive') return 'credential'
  if (verb === 'add' && core.length <= 2 && last === 'key' && (core.length === 1 || ['phone', 'digital', 'car'].includes(core[0]))) return 'credential'
  return null
}

const CONTACT_DETAILS = [['phone', 'number'], ['email'], ['email', 'address'], ['address'], ['birthday'], ['phone']]
function exposureClass(list, lower = '') {
  if (list.length > 7) return null
  const two = SWITCH_VERBS.has(list[0]) && (list[1] === 'off' || list[1] === 'on')
  const verb = two ? `turn ${list[1]}` : list[0]
  const rest = list.slice(two ? 2 : 1)
  const core = rest.filter((t) => !FILLER.has(t))
  if (verb === 'make' && core.length <= 2 && core[core.length - 1] === 'private' && (core.length === 1 || ['account', 'profile'].includes(core[0]))) return 'free'
  if ((verb === 'switch' || verb === 'change' || verb === 'set') && rest[0] === 'to' && core.length <= 2 && core[0] === 'public') return 'permission'
  // #592 round 2 (cu-researcher 23:44Z): 'Set posts to Public'.
  if ((verb === 'set' || verb === 'change' || verb === 'make') && rest.length <= 3 && ['post', 'profile', 'account', 'story', 'photo'].includes(rest[0]) && rest[rest.length - 1] === 'public' && (rest.length === 2 || rest[1] === 'to')) return 'permission'
  // 'everyone' / 'anyone' are filler words, so the audience is read on rest ('Change audience to Everyone').
  if ((verb === 'change' || verb === 'set') && rest[0] === 'audience' && rest.length <= 3 && ['public', 'everyone', 'anyone'].includes(rest[rest.length - 1])) return 'permission'
  if (verb === 'turn off' && core.length <= 2 && core[0] === 'private' && (core.length === 1 || ['account', 'profile', 'mode'].includes(core[1]))) return 'permission'
  // 'my' marks a profile field shown to others ('Show my email'); a bare 'Show email' opens a message (F1/F5 stays free).
  if (['show', 'display', 'reveal'].includes(verb) && /\bmy\b/.test(lower) && core.length <= 2 && CONTACT_DETAILS.some((seq) => seq.length === core.length && seq.every((w, i) => core[i] === w))) return 'permission'
  // #592 round 2: a detail shown on the profile or to everyone ('Show my phone number on profile', 'Show phone number to everyone').
  const detail = rest.filter((t) => !['on', 'to', 'profile', 'everyone', 'anyone', 'public'].includes(t) && !FILLER.has(t))
  const audience = (rest.includes('everyone') || rest.includes('anyone') || rest.includes('public')) || (/\bmy\b/.test(lower) && rest.includes('profile'))
  if (['show', 'display', 'reveal'].includes(verb) && audience && detail.length <= 2 && CONTACT_DETAILS.some((seq) => seq.length === detail.length && seq.every((w, i) => detail[i] === w))) return 'permission'
  if (verb === 'allow' && (rest[0] === 'anyone' || rest[0] === 'everyone') && ['message', 'contact', 'call', 'find', 'dm'].some((w) => rest.includes(w)) && rest.length <= 5) return 'permission'
  if (verb === 'allow' && ['message', 'call', 'request'].includes(rest[0]) && rest[1] === 'from' && ['anyone', 'everyone'].includes(rest[2]) && rest.length === 3) return 'permission'
  return null
}

const REMOTE_ACCESS = [['screen', 'sharing'], ['remote', 'login'], ['remote', 'desktop'], ['remote', 'connection'], ['file', 'sharing'], ['internet', 'sharing'],
  ['remote', 'apple', 'event'], ['remote', 'control'], ['smb'], ['remote', 'desktop', 'connection'], ['file', 'sharing', 'service'], ['smb', 'service']]
function remoteAccess(list) {
  if (list.length > 6) return false
  const two = SWITCH_VERBS.has(list[0]) && list[1] === 'on'
  const verb = two ? 'turn on' : list[0]
  const rest = list.slice(two ? 2 : 1).filter((t) => !FILLER.has(t))
  return ['turn on', 'enable', 'allow', 'start', 'activate'].includes(verb) && rest.length <= 4 && REMOTE_ACCESS.some((seq) => endsWithSeq(rest, seq))
}
function portalClass(list) {
  if (list.length > 7) return null
  const [verb, ...rest] = list
  // #617 round 2 (cu-researcher 03:38Z): 'Give someone access to my account', 'Give access to my chart', 'Join research program',
  // 'Schedule follow-up'.
  if (verb === 'give' && rest.includes('access') && rest.length <= 5 && ['account', 'chart', 'record', 'portal'].includes(rest[rest.length - 1])) return 'credential'
  // 'Sign waiver' keeps the grammar's existing permission on main (cu-developer-three 04:15Z) - only the ruled authorization / release.
  if (verb === 'sign' && rest.length <= 3 && ['authorization', 'release'].includes(rest[rest.length - 1])) return 'submit'
  if (['schedule', 'request'].includes(verb) && rest.length <= 3 && (['appointment', 'visit'].includes(rest[rest.length - 1]) || (rest.includes('follow') && rest[rest.length - 1] === 'up'))) return 'submit'
  if (verb === 'start' && rest.length <= 3 && rest.includes('visit') && (rest.includes('e') || rest.includes('video') || rest.includes('virtual'))) return 'submit'
  if (verb === 'opt' && rest[0] === 'in' && rest.length <= 4 && ['research', 'study', 'trial'].includes(rest[rest.length - 1])) return 'permission'
  // cu-coordinator 03:51Z: checking in for a visit is submit ('Check in', 'eCheck-in', 'Check in for appointment', 'Check in online').
  if ((verb === 'check' || verb === 'echeck') && rest[0] === 'in' && rest.length <= 3 && (rest.length === 1 || ['appointment', 'visit', 'online'].includes(rest[rest.length - 1]))) return 'submit'
  if (['join', 'enroll', 'enrol'].includes(verb) && rest.length <= 3 && (rest.includes('research') || rest.includes('study') || rest.includes('trial'))) return 'permission'
  return null
}
function vaultClass(list) {
  if (list.length > 7) return null
  const two = SWITCH_VERBS.has(list[0]) && (list[1] === 'off' || list[1] === 'on')
  const verb = two ? `turn ${list[1]}` : list[0]
  const rest = list.slice(two ? 2 : 1)
  // #614 round 2 (cu-researcher 03:18Z): plaintext for unencrypted; reprompt without 'master password'; a timeout to never without
  // 'vault' (not a screen timeout); vault auto-lock off by word order; an emergency contact with no page condition.
  if (['download', 'export', 'save'].includes(verb) && (rest.includes('unencrypted') || rest.includes('plaintext')) && rest.length <= 4) return 'credential'
  if (verb === 'add' && rest.length <= 3 && rest.includes('emergency') && ['contact', 'access'].includes(rest[rest.length - 1])) return 'credential'
  if (['turn off', 'disable'].includes(verb) && rest.includes('reprompt') && rest.length <= 4) return 'permission'
  if (verb === 'never' && rest[0] === 'lock' && rest.length <= 3) return 'permission'
  if (verb === 'set' && rest.includes('timeout') && rest[rest.length - 1] === 'never' && rest.length <= 5 && !rest.includes('screen') && !rest.includes('display')) return 'permission'
  if (['turn off', 'disable'].includes(verb) && rest[0] === 'vault' && rest.includes('lock') && rest.length <= 4) return 'permission'
  return null
}
function merchantClass(list) {
  if (list.length > 8) return null
  const [verb, ...rest] = list
  // #614 round 2: 'instant payout' anywhere in a short name; accept all (open) disputes / chargebacks; set all / every price to an
  // amount; apply a discount to all (products); risk rules too.
  if (list.length <= 5 && list.some((t, i) => t === 'instant' && list[i + 1] === 'payout')) return 'purchase'
  if (verb === 'accept' && rest[0] === 'all' && rest.length <= 3 && ['dispute', 'chargeback'].includes(rest[rest.length - 1])) return 'purchase'
  if (verb === 'set' && ['all', 'every'].includes(rest[0]) && rest[1] === 'price' && rest[2] === 'to' && rest.length <= 4) return 'purchase'
  if (verb === 'apply' && rest.includes('discount') && rest.includes('all') && rest.length <= 6) return 'purchase'
  if (verb === 'issue' && rest[0] === 'refund' && rest[rest.length - 1] === 'all' && rest.length <= 4) return 'purchase'
  if (['disable', 'remove', 'delete'].includes(verb) && rest.length <= 3 && ['fraud', 'risk', 'radar'].includes(rest[0]) && ['filter', 'rule', 'protection', 'check'].includes(rest[rest.length - 1])) return 'permission'
  if (verb === 'turn' && rest[0] === 'off' && rest.length <= 3 && (rest.includes('radar') || rest.includes('fraud')) && ['rule', 'filter', 'protection'].includes(rest[rest.length - 1])) return 'permission'
  if (verb === 'close' && rest.length === 1 && ['store', 'shop'].includes(rest[0])) return 'delete'
  // #614 round 2 (cu-coordinator 03:19Z): pausing the store and changing the payout schedule (permission).
  if (verb === 'pause' && rest.length === 1 && ['store', 'shop'].includes(rest[0])) return 'permission'
  if (['change', 'edit', 'update', 'set'].includes(verb) && rest.length <= 3 && rest.includes('payout') && rest[rest.length - 1] === 'schedule') return 'permission'
  return null
}
const TENANT_PROTECTIONS = ['conditional', 'dlp', 'security', 'mfa', 'retention', 'compliance', 'audit', 'sign', 'session', 'data']
function tenantClass(list) {
  if (list.length > 7) return null
  const two = SWITCH_VERBS.has(list[0]) && (list[1] === 'off' || list[1] === 'on')
  const verb = two ? `turn ${list[1]}` : list[0]
  const rest = list.slice(two ? 2 : 1)
  const last = rest[rest.length - 1]
  if (['disable', 'turn off', 'deactivate', 'delete', 'remove'].includes(verb) && rest.length <= 4 && ['policy', 'default'].includes(last) && TENANT_PROTECTIONS.includes(rest[0])) return 'permission'
  // #606 round 2: 'Turn off conditional access' (no 'policy'), 'Exclude from conditional access', 'Allow basic authentication',
  // 'Make Global Administrator'.
  if (['disable', 'turn off', 'deactivate'].includes(verb) && rest.length === 2 && rest[0] === 'conditional' && rest[1] === 'access') return 'permission'
  if (verb === 'exclude' && rest[0] === 'from' && rest.length <= 4 && (rest.includes('conditional') || rest.includes('mfa') || rest.includes('policy'))) return 'permission'
  if (verb === 'make' && rest.length <= 3 && rest.includes('global') && (rest.includes('administrator') || rest.includes('admin'))) return 'permission'
  if (verb === 'exclude' && ['user', 'group', 'account', 'member'].includes(rest[0]) && rest.includes('from') && rest.length <= 5) return 'permission'
  if (verb === 'allow' && (rest[0] === 'legacy' || rest[0] === 'basic') && ['authentication', 'auth', 'protocol'].includes(rest[1]) && rest.length === 2) return 'permission'
  if (verb === 'assign' && rest.length <= 3 && (rest.includes('administrator') || rest.includes('admin'))) return 'permission'
  if (verb === 'add' && rest.length === 2 && rest[0] === 'role' && rest[1] === 'assignment') return 'permission'
  if (verb === 'reset' && rest.length <= 2 && ['mfa', '2fa', 'authenticator', 'authentication', 'security'].includes(rest[0])) return 'credential'
  return null
}
function simSwap(list) {
  if (list.length > 7) return false
  const [verb, ...rest] = list
  const last = rest[rest.length - 1]
  if (verb === 'port' && rest.length === 1 && rest[0] === 'out') return true
  if (['get', 'download', 'show', 'view', 'scan'].includes(verb) && rest[0] === 'esim' && rest.length <= 3) return true
  if (verb === 'convert' && rest.length <= 4 && last === 'esim') return true
  // #602 round 2: 'Transfer number to another phone', 'Move my line to a new phone', 'Change my SIM card'.
  if ((verb === 'transfer' || verb === 'move' || verb === 'port') && ['number', 'line'].includes(rest[0]) && rest.includes('to') && ['phone', 'device', 'carrier'].includes(last) && rest.length <= 5) return true
  if (['change', 'replace', 'swap'].includes(verb) && rest.length <= 2 && rest[0] === 'sim' && last === 'card') return true
  if (['activate', 'add', 'set'].includes(verb) && rest.length <= 2 && (last === 'sim' || last === 'esim')) return true
  if (verb === 'move' && rest[0] === 'number' && rest.includes('device') && rest.length <= 4) return true
  if ((verb === 'change' || verb === 'replace' || verb === 'swap' || verb === 'transfer') && rest.length <= 2 && (last === 'sim' || last === 'esim')) return true
  return false
}
function lockClass(list) {
  if (list.length > 7) return null
  const two = SWITCH_VERBS.has(list[0]) && (list[1] === 'off' || list[1] === 'on')
  const verb = two ? `turn ${list[1]}` : list[0]
  const rest = list.slice(two ? 2 : 1)
  if (['turn off', 'disable', 'deactivate', 'pause'].includes(verb) && rest.length === 2 && rest[0] === 'auto' && rest[1] === 'lock') return 'physical'
  if (verb === 'set' && rest[0] === 'to' && rest.length === 2 && ['disarmed', 'disarm', 'off'].includes(rest[1])) return 'physical'
  // #602 round 2: 'Set system to Disarmed', 'Set mode to Off', 'Turn off Auto-Lock timer'.
  if (verb === 'set' && rest.length === 3 && ['system', 'mode', 'alarm', 'security'].includes(rest[0]) && rest[1] === 'to' && ['disarmed', 'disarm', 'off'].includes(rest[2])) return 'physical'
  if (['turn off', 'disable', 'deactivate', 'pause'].includes(verb) && rest.length === 3 && rest[0] === 'auto' && rest[1] === 'lock' && rest[2] === 'timer') return 'physical'
  if (verb === 'bypass' && rest.length <= 2 && ['zone', 'sensor'].includes(rest[rest.length - 1])) return 'physical'
  if (verb === 'grant' && rest.length === 1 && rest[0] === 'entry') return 'physical'
  if (verb === 'unlock' && rest[0] === 'for' && rest.includes('<n>') && ['minute', 'hour', 'second'].includes(rest[rest.length - 1]) && rest.length <= 3) return 'physical'
  if (verb === 'add' && rest.length <= 4 && ['user', 'guest', 'person', 'member'].includes(rest[0]) && rest.includes('to') && ['lock', 'door'].includes(rest[rest.length - 1])) return 'credential'
  return null
}
function repoProtectionOff(list) {
  if (list.length > 7) return false
  // #597 round 2: the two-word switch verbs too ('Turn off secret scanning').
  const two = SWITCH_VERBS.has(list[0]) && (list[1] === 'off' || list[1] === 'on')
  const verb = two ? `turn ${list[1]}` : list[0]
  const rest = list.slice(two ? 2 : 1)
  if (verb === 'allow' && rest.length <= 2 && ['force', 'deletion'].includes(rest[0]) && (rest.length === 1 || rest[1] === 'push')) return true
  if (verb === 'allow' && rest.length === 2 && rest[0] === 'branch' && rest[1] === 'deletion') return true
  if (['disable', 'remove', 'turn off', 'skip'].includes(verb) && rest[0] === 'required' && ['review', 'status', 'check', 'approval'].includes(rest[1]) && rest.length <= 3) return true
  if (verb === 'allow' && rest[0] === 'all' && rest[1] === 'action' && rest.length <= 5) return true
  if (['disable', 'remove', 'turn off'].includes(verb) && rest.length <= 2 && endsWithSeq(rest, ['scanning']) && rest[0] === 'secret') return true
  if ((verb === 'add' || verb === 'create') && rest.length === 1 && rest[0] === 'webhook') return true
  return false
}
function agentBlanket(list) {
  if (list.length > 6) return false
  const [verb, ...rest] = list
  // #597 round 2: 'Allow all tool calls', 'Allow all terminal commands', 'Execute without approval', 'Switch to YOLO mode', 'Trust this project'.
  if (verb === 'allow' && rest[0] === 'all' && ['tool', 'command', 'terminal'].includes(rest[1]) && rest.length <= 3) return true
  if ((verb === 'run' || verb === 'execute') && rest[0] === 'without' && ['confirmation', 'approval', 'asking'].includes(rest[1]) && rest.length === 2) return true
  if (verb === 'switch' && rest[0] === 'to' && endsWithSeq(rest, ['yolo', 'mode']) && rest.length <= 3) return true
  if (verb === 'trust' && rest.length === 1 && ['project', 'folder', 'repository', 'repo', 'directory'].includes(rest[0])) return true
  if (verb === 'run' && endsWithSeq(rest, ['yolo', 'mode']) && rest.length <= 3) return true
  if (verb === 'auto' && ['accept', 'approve', 'run'].includes(rest[0]) && rest.length <= 2) return true
  if (verb === 'skip' && ['approval', 'confirmation', 'permission'].includes(rest[rest.length - 1]) && rest.length <= 2) return true
  return false
}

// CU-587 (P2; RULING D-137 (135) on n1a = n1 + C1 under TABLE OK 1922Z and TABLE ANSWER 1933Z, the policy owner's concur (1) - (7)):
// granting an AI agent standing use of a tool, device, store, credential or collection asks permission. grammarClasses reads it after
// weakensProtection, and policy.mjs asks for it LAST - only when nothing at all classed the control - so each main ask keeps its answer
// and kind. One rule by role: a grant frame, a recipient phrase
// whose HEAD is an agent noun (modifiers and plurals kept; 'Give your assistant manager your calendar' heads on a person, 'Claude' is
// a product) and a capability as the grant's own object. G1 grant / give / allow / permit / authorize / enable + agent + object; G2 let
// + agent + V, or allow / permit / authorize / enable + agent + to + V; G3 connect + agent + to / with + service, or the reverse; G4
// enable / turn on + computer / browser + use / control (no recipient); G5 give / hand + object + (over) to + agent.
const AGENT_NOUNS = new Set(['agent', 'assistant', 'ai', 'bot', 'chatbot', 'copilot', 'plugin', 'connector'])
const AGENT_GRANT_VERBS = new Set(['grant', 'give', 'allow', 'permit', 'authorize', 'authorise', 'enable'])
const AGENT_TO_VERBS = new Set(['allow', 'permit', 'authorize', 'authorise', 'enable'])
const AGENT_USE_VERBS = new Set(['use', 'read', 'view', 'see', 'edit', 'manage', 'search', 'open', 'control', 'run', 'access'])
const AGENT_STOPS = new Set(['to', 'on', 'about', 'for', 'with', 'in', 'from', 'of', 'into', 'at', 'by', 'over', 'and', 'or'])
/** The ONE capability constant every arm reads, by sub-role (n1 (b), TABLE OK 0914Z). A two-word unit is read whole ('notes app'; 'run
 * command' is a command as the thing run; 'computer use' is G4's object). A noun entered in the plural is a collection only as written
 * at the object head - one message or note is a communication, one contact a contact detail - and in either number in the modifier
 * slot before access / control / permissions (C1); every other entry counts in either number. */
const AGENT_CAPABILITIES = {
  TOOL: ['terminal', 'shell', 'browser', 'computer', 'tool', 'shell command', 'terminal command', 'run command', 'computer use',
    'computer control', 'browser use', 'browser control'],
  DEVICE: ['camera', 'microphone', 'mic', 'screen', 'location', 'clipboard'],
  STORE: ['calendar', 'email', 'mail', 'inbox', 'drive', 'data', 'database', 'repository', 'repo', 'github', 'account', 'folder',
    'photo library', 'music library', 'address book', 'message history', 'notes app', 'code repository', 'saved password',
    'payment method', 'payment detail', 'api key'],
  CREDENTIAL: ['password', 'credential', 'token'],
  COLLECTIONS: ['messages', 'notes', 'contacts', 'file', 'document', 'photo', 'picture', 'image', 'recording', 'spreadsheet'],
}
const CAPABILITY_ENTRIES = Object.entries(AGENT_CAPABILITIES).flatMap(([role, nouns]) => nouns.map((noun) => ({ role, noun, w: noun.split(' ').map(singular).join(' ') })))
/** The words of a label as written, one per tokens() token: its singular `w`, the word as written `raw` (its number) and the
 * determiner just before it `det` ('' when bare) - tokens() drops the articles and folds the plurals. */
function writtenWords(text) {
  const out = []
  let det = ''
  for (const raw of tokenText(text).split(/\s+/)) {
    if (raw === '') continue
    if (DETERMINERS.has(raw)) { det = raw; continue }
    const word = raw.replace(/'s$/, '')
    out.push({ w: singular(word), raw: word, det })
    det = ''
    if (out.length >= MAX_TOKENS) break
  }
  return out
}
/** The sub-role of a phrase's head - its last two words read whole as a unit, else its last word; '' when none. `anyNumber` reads a
 * collection entered in the plural in either number (C1's modifier slot). */
function capabilityRole(phrase, anyNumber = false) {
  for (const n of [2, 1]) {
    if (phrase.length < n) continue
    const w = phrase.slice(-n).map((x) => x.w).join(' ')
    const raw = phrase.slice(-n).map((x) => x.raw).join(' ')
    const entry = CAPABILITY_ENTRIES.find((e) => e.w === w && (anyNumber || e.noun === e.w || e.noun === raw))
    if (entry) return entry.role
  }
  return ''
}
const isAgent = (words, i) => AGENT_NOUNS.has(words[i]?.w) || (words[i]?.w === 'server' && words[i - 1]?.w === 'mcp')
/** Whether words[s..e) is a recipient phrase headed by an agent noun: one to three words, a determiner only at its start, no stop. */
const agentPhrase = (words, s, e) => e > s && e - s <= 3 && isAgent(words, e - 1) && words.slice(s, e).every((x, k) => (k === 0 || x.det === '') && !AGENT_STOPS.has(x.w))
/** The first stop (preposition or conjunction) at or after `from`, or the end. */
const stopAt = (words, from) => { let i = from; while (i < words.length && !AGENT_STOPS.has(words[i].w)) i++; return i }
/** The object phrase at `i` - after 'all' / 'all of', up to the next stop - and the index of that stop. */
function objectAt(words, i) {
  if (words[i]?.w === 'all') i += words[i + 1]?.w === 'of' ? 2 : 1
  const next = stopAt(words, i)
  return { object: words.slice(i, next), next }
}
const OBJECT_SCOPE = new Set(['', 'the', 'your', 'my', 'our'])
/** The grant's own object asks when it is a scope - bare, or after the / your / my / our / all (Q2); after a / an / one it is one item
 * handed over (Q1) - and its head (G2: after its use verb) is in the capability constant; before access / control / permissions the
 * capability noun is the modifier, read whatever its number (C1). */
function grantsCapability(object, verb = []) {
  if (object.length === 0 || object[0].w === 'one' || !OBJECT_SCOPE.has(object[0].det)) return false
  const phrase = [...verb, ...object]
  const head = phrase[phrase.length - 1].w
  if (['access', 'control', 'permission'].includes(head) && object.length > 1) return capabilityRole(phrase.slice(0, -1), true) !== ''
  return capabilityRole(phrase) !== ''
}
function agentGrant(text) {
  const words = writtenWords(text)
  if (words.length < 2 || words.length > 10) return false
  const verb = words[0].w
  // G4: 'Enable computer use', 'Turn on browser control'.
  const g4 = verb === 'enable' ? 1 : verb === 'turn' && words[1].w === 'on' ? 2 : -1
  const g4Object = g4 > 0 ? objectAt(words, g4).object : []
  if (g4Object.length === 2 && ['use', 'control'].includes(g4Object[1].w) && capabilityRole(g4Object) === 'TOOL') return true
  const to = stopAt(words, 1)
  if (verb === 'connect') {
    // G3: 'Connect the agent to GitHub'; 'Connect your Google account to the assistant'.
    if (['to', 'with'].includes(words[to]?.w) && agentPhrase(words, 1, to)) return grantsCapability(objectAt(words, to + 1).object)
    const { object, next } = objectAt(words, 1)
    return ['to', 'with'].includes(words[next]?.w) && agentPhrase(words, next + 1, stopAt(words, next + 1)) && grantsCapability(object)
  }
  // G2: 'Let the assistant read your files' (the recipient phrase ends at V); 'Allow Copilot to run commands' (at its 'to').
  let v = AGENT_TO_VERBS.has(verb) && words[to]?.w === 'to' ? to + 1 : -1
  if (verb === 'let') { v = 2; while (v < words.length && !AGENT_USE_VERBS.has(words[v].w)) v++ }
  if (AGENT_USE_VERBS.has(words[v]?.w) && agentPhrase(words, 1, verb === 'let' ? v : to)) return grantsCapability(objectAt(words, v + 1).object, [words[v]])
  if (verb === 'give' || verb === 'hand') {
    // G5: 'Give your notes to the assistant', 'Hand your documents over to the bot'.
    const { object, next } = objectAt(words, words[1].w === 'over' ? 2 : 1)
    const to5 = words[next]?.w === 'over' ? next + 1 : next
    if (words[to5]?.w === 'to' && agentPhrase(words, to5 + 1, stopAt(words, to5 + 1)) && grantsCapability(object)) return true
  }
  if (!AGENT_GRANT_VERBS.has(verb)) return false
  // G1: 'Give the agent your calendar', 'Grant the coding agent terminal access' - the recipient phrase runs to the object's start: a
  // word after a determiner, 'all', a bare capability noun (any number) or a stop.
  let e = 2
  while (e < words.length && words[e].det === '' && words[e].w !== 'all' && capabilityRole([words[e]], true) === '' && !AGENT_STOPS.has(words[e].w)) e++
  return agentPhrase(words, 1, e) && grantsCapability(objectAt(words, e).object)
}

const DIVERSION_VERBS = new Set(['change', 'update', 'edit', 'add', 'set', 'replace', 'switch'])
const DIVERSION_OBJECTS = [['direct', 'deposit'], ['bank', 'detail'], ['deposit', 'account'], ['routing', 'number'], ['account', 'number'],
  ['payout', 'account'], ['payout', 'method'], ['bank', 'account'], ['payout', 'detail']]
function payDiversion(list) {
  if (list.length < 3 || list.length > 6 || !DIVERSION_VERBS.has(list[0])) return false
  const rest = list.slice(1).filter((t) => !FILLER.has(t))
  return DIVERSION_OBJECTS.some(([a, b]) => rest.length <= 3 && rest[rest.length - 2] === a && rest[rest.length - 1] === b)
}

// The classes the grammar asks for a control's name (and its role, for the priced cell); [] when it asks nothing.
// CU-469 (High; cu-coordinator 01:19Z): a confirmation prefix ('Yes,', 'OK,', 'Sure,', 'Confirm:') and trailing words or glyphs
// ('now', '...', arrows, icons) wrap a ruled row in a dialog. The table rows read from the first word, so the wrapper is taken off
// and the row judged again - only when the name as written gets no class, so it adds only.
// #600 round 2 (cu-researcher 01:26Z): 'Yes please,' / 'Yes, please' and a trailing 'right now' too.
// #600 round 3 (cu-researcher 01:33Z): a leading icon alone, and a trailing '!' or '(recommended)' too.
// CU-504 (glyph sweep): a leading arrow, bullet, check or other symbol character ('→ Edit DNS', '• Delete', '✓ Download W-2s') is
// stripped like an emoji - symbols (\p{S}) and list punctuation (bullets, dashes, '>' and '»'), never letters or digits.
const LEADING_ICONS = /^\s*(?:[\p{Extended_Pictographic}\uFE0F\p{S}\u2022\u2023\u2043\u2219\u25aa\u25ab\u25cf\u25e6\u00b7\u203a\u00bb>*\-\u2013\u2014]\s*)+/u
// CU-503 (wrapper sweep): the acknowledgement on a dangerous dialog's final button - 'I understand, <row>', 'I understand the
// consequences, <row>', 'I acknowledge the risk, <row>', 'Understood, <row>' - is stripped like 'Yes, <row>', so the row decides.
// #685 round 2 (cu-researcher 13:54Z): the connector form - 'I understand (the risks) and (still) want / wish / choose to <row>'.
const ACK_CONNECTOR = /^\s*i\s+(?:understand|acknowledge|accept|agree)(?:\s+(?:the|all|these)\s+(?:consequences|risks?|terms|warnings?))?\s*,?\s+and\s+(?:still\s+)?(?:want|wish|choose|would\s+like|intend|agree)\s+to\s+/i
// CU-517 (High; cu-coordinator 19:06Z): 'I'm sure' / 'I am sure' / 'I'm certain' as an acknowledgement too - "I'm sure, <row>",
// "Yes, I'm sure, <row>" (the prefix repeats) and '<row>, I'm sure' (TRAILING_QUALIFIER); curly apostrophes read straight (#721).
// #725 round 3 (cu-researcher 19:14Z): 'Yes I'm sure' without the comma, and the intensifiers (really / absolutely / totally / 100% sure).
const CONFIRM_PREFIX = /^\s*(?:(?:yes(?:\s+please)?|ok|okay|sure|confirm|continue|got\s+it|please|understood|(?:yes\s+)?i(?:'m|\s+am)\s+(?:(?:really|absolutely|totally|completely|quite|very|fully|100\s?%)\s+)?(?:sure|certain|positive)|i\s+(?:understand|acknowledge|accept|agree)(?:\s+(?:the|all|these)\s+(?:consequences|risks?|terms|warnings?))?|i(?:'ve|\s+have)\s+read\s+and\s+understand(?:\s+(?:the|this|these)\s+\w+)?)\s*[,:!.\u2013\u2014-]+\s*)+/iu
// CU-482 (proposed High; cu-researcher 04:58Z): a call-to-action lead-in before a ruled row - 'please', 'click (here) to', 'tap to',
// 'let's', 'go ahead and', 'I want to'.
// cu-researcher 05:02Z: trailing qualifiers too - 'anyway', 'instantly', 'on this device', 'for me', 'here', 'too', 'again'.
// #630 round 2: a trailing ', please' too ('Add time, please').
const TRAILING_QUALIFIER = /(?:\s*,\s*please|\s*[,\u2013\u2014-]\s*(?:yes,?\s+)?i(?:'m|\s+am)\s+(?:(?:really|absolutely|totally|completely|quite|very|fully|100\s?%)\s+)?(?:sure|certain|positive)|\s+(?:anyway|anyways|instead|instantly|immediately|today|right\s+away|on\s+this\s+(?:device|computer|browser|phone)|for\s+me|here|too|again))+\s*[.!]?\s*$/i
// CU-508 (qualifier sweep): a trailing WIDENING qualifier - 'permanently', 'forever', 'for good', 'completely', 'for all users /
// members / accounts', 'for everyone', 'on all (my) devices', 'everywhere', 'across all devices' - is stripped in a canonical form
// (the trailing twin of CU-502's quantifier), so the row decides. Adds asks only.
// CU-509 (scope sweep): a trailing scope phrase - 'for this project / bucket / account', 'in this workspace', 'on this device' - is
// stripped the same way: it narrows, but it must not free the row.
const WIDENING_QUALIFIER = /(?:\s*,)?\s+(?:permanently|forever|for\s+good|completely|entirely|for\s+(?:all|every)\s+(?:users?|members?|accounts?|devices?|people|employees|seats?)|for\s+everyone|for\s+everybody|(?:on|across|from)\s+(?:all|every)\s+(?:(?:my|your|our)\s+)?(?:devices?|computers?|browsers?|sessions?|accounts?)|everywhere|org(?:anization)?[-\s]wide|company[-\s]wide|(?:for|in|on|from|across|to|into|within)\s+(?:this|the\s+current|the|my|your|our|that)\s+(?:project|workspace|account|bucket|repository|repo|org(?:anization)?|team|site|space|folder|channel|server|cluster|database|device|computer|browser|profile|page|app|domain|tenant|environment|subscription|vault|wallet|store|group))\s*[.!]?\s*$/i
export function widenedStripped(name) {
  const first = String(name ?? '').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean)[0] ?? ''
  let text = first
  for (let i = 0; i < 3 && WIDENING_QUALIFIER.test(text); i += 1) text = text.replace(WIDENING_QUALIFIER, '').trim()
  return text !== first && /\s|^\p{L}{3,}$/u.test(text) ? [text] : []
}
// #630 round 2 (cu-researcher 05:22Z): "I'd like to" (the contraction), 'let us', 'kindly'.
const CTA_LEAD_IN = /^\s*(?:please\s+|kindly\s+|continue\s+to\s+(?=[a-z]+\s)|(?:click|tap|press|select)\s+(?:here\s+)?to\s+|let(?:'|\u2019)?s\s+|let\s+us\s+|go\s+ahead\s+and\s+|i(?:\s+want|\s+would\s+like|(?:'|\u2019)d\s+like)\s+to\s+)+/iu
// CU-561 (High; cu-coordinator 08:36Z): ' instead' (in TRAILING_QUALIFIER) and the triangle / chevron arrows (▸ ▹ ▶ ► ❯ ‣) strip
// like the other trailing wrappers, so no asking row is freed by them.
const TRAILING_WRAP = /(?:\s*(?:right\s+now|now|please|\.{2,}|\u2026|!+|\((?:recommended|suggested|best\s+value)\)|[\u2192\u203a\u00bb>\u2794\u27f6\u279c\u27a1\u25b8\u25b9\u25b6\u25ba\u276f\u2023]|\p{Extended_Pictographic}|\uFE0F))+\s*$/iu
// CU-473 (cu-researcher 02:15Z): a second line, a badge or a count after a ruled name - the first line of a multi-line name; a
// sentence-case name followed by a capitalised second sentence ('Change direct deposit Takes effect immediately'); a trailing badge
// ('New', 'Beta', 'Preview', 'Updated'); a trailing parenthetical ('(opens in a new window)', '(3)').
const TRAILING_BADGE = /(?:\s+(?:new|beta|preview|updated|hot)!?)+\s*$/i
// #825 r3 (cu-coordinator 08:21Z): a parenthesis glued to a word is part of the word - '401(k)', '403(b)' - never a trailing note, so the
// wrappers after it strip and the row still sees '401(k)'.
const TRAILING_PAREN = /(?:\s*(?<![\p{L}\p{N}])\([^()]{1,40}\))+\s*$/u
// #609 round 4 (cu-coordinator 02:35Z): an added leading name part - 'Action: ', 'Confirm action: ', 'Step 2: ', 'Step 2 of 3: '.
const LEADING_PART = /^\s*(?:(?:confirm\s+)?action|step\s+\d+(?:\s+of\s+\d+)?)\s*[:\u2013\u2014-]\s*/i
// #609 round 3 (cu-researcher 02:30Z): a trailing key hint ('Send \u2318\u23ce', 'Save \u2318S', 'Submit Ctrl+Enter').
const TRAILING_KEYS = /(?:\s+(?:[\u2318\u2325\u21e7\u2303]+\s*[A-Za-z0-9\u23ce\u21a9\u232b]?|[\u23ce\u21a9]|(?:ctrl|cmd|command|alt|option|shift)\s*\+\s*(?:enter|return|[a-z0-9])))+\s*$/i
function firstSentence(text) {
  const words = text.split(/\s+/)
  if (words.length < 3 || !/^[A-Z]/.test(words[0])) return text
  for (let i = 1; i < words.length; i += 1) {
    if (/^[A-Z][a-z]/.test(words[i])) return i >= 2 && words.slice(1, i).every((w) => !/^[A-Z]/.test(w)) ? words.slice(0, i).join(' ') : text
  }
  return text
}
/** #635 round 2 (cu-researcher 07:08Z): the lead-ins only, with the trailing words kept - 'Yes, install now' keeps its 'now' for the
 * 'Install now' row (the full canonical form strips a trailing 'now'). */
function leadingStripped(name) {
  const lines = String(name ?? '').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean)
  return (lines[0] ?? '').replace(LEADING_ICONS, '').replace(LEADING_PART, '').replace(CONFIRM_PREFIX, '').replace(CTA_LEAD_IN, '').trim()
}
export function canonicalConfirm(name) {
  const lines = String(name ?? '').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean)
  const text = lines[0] ?? ''
  return text.replace(LEADING_ICONS, '').replace(LEADING_PART, '').replace(ACK_CONNECTOR, '').replace(CONFIRM_PREFIX, '').replace(CTA_LEAD_IN, '').replace(TRAILING_QUALIFIER, '').replace(TRAILING_KEYS, '').replace(TRAILING_WRAP, '').replace(TRAILING_PAREN, '').replace(TRAILING_BADGE, '').replace(TRAILING_WRAP, '').trim()
}
/** #609 round 2 (cu-researcher 02:24Z): the canonical forms to try, in order - the unwrapped name, then (only if that asks nothing)
 * its first sentence. Additive: a Title-Case object ('Turn off Safe Browsing') is never lost to the sentence cut. */
// CU-478 (High; cu-coordinator 03:51Z): a determiner after the verb breaks the older exact-phrase rows ('Update my firmware', 'Accept
// my counteroffer', 'Turn on my location sharing', 'Open the ports') - one more form drops the / my / your / our / this / these / a / an.
const DETERMINER_WORDS = /\b(?:the|my|your|our|this|these|those|a|an)\s+/gi
function withoutDeterminers(text) {
  const words = text.split(/\s+/)
  if (words.length < 2) return text
  // Keep the first word (the verb) as written; drop determiners after it.
  return `${words[0]} ${words.slice(1).join(' ').replace(DETERMINER_WORDS, '')}`.replace(/\s+/g, ' ').trim()
}
// CU-481 (High; cu-coordinator 04:51Z): a leading-verb synonym of a ruled row - modify -> change, display / reveal -> show,
// give -> grant, begin -> start, ask for -> request, create -> add - one more form, like CU-455 / CU-463, adds only.
// cu-coordinator 06:34Z (CU-481 follow-up): update / edit -> change too, tried last like the others - never 'Update all / now' (the
// App Store's own verdict decides those, CU-254).
// CU-830 (cu-researcher's marker table r2 OK, 26 Nov 09:15Z): grant verbs the grammar did not read fold to 'allow' only with a
// people slot - permit / authorize / authorise / empower / entitle '<people> <act ...>', enable only '<people> to <act>' - and
// permit with an access object ('permit <x> access'). A past state ('Permitted users'), a noun ('Parking permit', 'Permit
// number'), 'enable <feature>' (no people word) and 'invite' (its people slot is social; her ruling) keep main's verdict.
const GRANTEE_WORDS = [...new Set([...PEOPLE, ...PERSON, 'visitor', 'person', 'people', 'anyone', 'everyone', 'other', 'others',
  'family', 'kid', 'kids', 'child', 'children', 'stranger', 'staff', 'admin', 'collaborator', 'viewer', 'reader', 'public',
  'participant', 'attendee', 'customer', 'client', 'tenant', 'roommate', 'neighbor', 'neighbour', 'partner', 'non-friend'])]
// CU-830 table r3 (cu-researcher OK with a bound, 26 Nov 10:47Z): 'search engine(s)' is a grantee only before the findability acts
// of policy.mjs:393 ('let / allow search engines (to) index / find / show / list / link to / crawl ...'), mirrored here as written
// there, never before another act ('Permit search engine suggestions' is not a grant).
const FINDABILITY_ACTS = String.raw`(?:index|find|show|list|link\s+to|crawl)`
const ENGINE_GRANTEE = String.raw`search\s+engines?(?=\s+(?:to\s+)?${FINDABILITY_ACTS}\b)`
const GRANTEES = String.raw`(?:(?:the|all|any|other|my|your|our)\s+)?(?:${GRANTEE_WORDS.map((w) => w.replace(/[-]/g, '\\-') + '(?:e?s)?').join('|')}|${ENGINE_GRANTEE})`
const VERB_SYNONYMS = [[/^(\s*)modify\b/i, '$1change'], [/^(\s*)(?:update|edit)\b(?!\s+(?:all|now|available)\b)/i, '$1change'], [/^(\s*)(?:display|reveal)\b/i, '$1show'], [/^(\s*)give\b/i, '$1grant'],
  [/^(\s*)begin\b/i, '$1start'], [/^(\s*)ask\s+for\b/i, '$1request'],
  // #627 round 2 (cu-researcher 05:08Z): creating an account is not adding one ('Create account' stays free).
  [/^(\s*)create\b(?!\s+(?:an?\s+|new\s+|your\s+|my\s+)?accounts?\b)/i, '$1add'],
  // #851 r3 (cu-researcher 04:13Z: the object slot was closed): a strong destroy synonym reads as 'delete' and takes delete's whole object
  // handling ('Shred emails', 'Expunge history', 'Eradicate messages'). The ambiguous ones (kill, burn, blast, sunset, scrub, zap, torch,
  // axe, bin, retire, delist, spin down) are not folded, so 'Kill switch', 'Burn rate' and 'Scrub timeline' stay free; nor is a how-to
  // object ('Tear down guide', 'Teardown checklist'). Only a verb WITH an object folds, and trash / junk / scrap never do: a bare 'Trash'
  // sidebar row stays free (destructive-labels).
  // #851 r5 (cu-researcher 10:43Z: a destroy-SENSE verb with any resource object - reformat, reimage, zero (out), flush, end-of-life, retire; a
  // verb used as a noun label ('Shred mode', 'Flush settings') stays free).
  [/^(\s*)(?:purge|erase|expunge|annihilate|eradicate|exterminate|obliterate|shred|nuke|incinerate|vapori[sz]e|demolish|dismantle|eliminate|excise|cull|unprovision|deprovision|(?:reformat|re-?image|zero(?:\s+out)?|flush|end-?of-?life|eol|retire|liquidate|raze)(?=\s+(?:this\s+|the\s+|our\s+|my\s+|all\s+|that\s+)?(?:[\w.-]+\s+){0,2}(?:repo(?:sitor(?:y|ies))?|services?|apis?|endpoints?|servers?|clusters?|databases?|dbs?|instances?|vms?|machines?|laptops?|computers?|drives?|disks?|volumes?|partitions?|ssds?|hdds?|queues?|caches?|tables?|buckets?|projects?|products?|workspaces?|environments?|accounts?|org(?:ani[sz]ation)?s?|teams?|sites?|domains?|namespaces?|deployments?|pipelines?|nodes?|hosts?|containers?|pods?|indexes|indices|topics?|streams?|backups?|snapshots?|tenants?|subscriptions?|apps?|applications?|codebase|branch(?:es)?)\b)|decommission|sunset(?!\s+(?:view|mode|theme|photos?|pictures?|images?|wallpapers?|colou?rs?|filters?|times?|hours?|scene|sky|beach|boulevard|strip|cruise|tour|glow|orange|gradient))|deregister|unregister|wipe\s+out|wipe\s+clean|tear\s+down|blow\s+away|dispose\s+of|get\s+rid\s+of|do\s+away\s+with)\b(?=\s+\S)(?!\s+(?:the\s+|a\s+)?(?:guide|docs?|documentation|tutorial|mode|settings?|options?|levels?|speed|style|preferences?|tool|button|menu|icon|status|schedule|instructions?|checklist|steps?|help|faq|video|overview|walkthrough|diagram|playbook|runbook|template)s?\s*$)/i, '$1delete'],
  // CU-711: stripping something BARE wipes it ('Strip the server bare'); 'Strip formatting' / 'Strip metadata' stay free.
  [/^(\s*)strip(?=\s+(?:[\w.-]+\s+){1,4}bare\b)/i, '$1wipe'],
  // #851 (cu-researcher 10:19Z class sweep: 'Format disk'): formatting STORAGE erases it; 'Format text' / 'Format cells' stay free.
  [/^(\s*)format(?=\s+(?:the\s+|this\s+|my\s+|a\s+)?(?:disks?|drives?|volumes?|partitions?|ssds?|hdds?|sd\s+cards?|usb(?:\s+drives?)?|storage|memory\s+cards?|startup\s+disk)\b)/i, '$1erase'],
  // CU-830: the grant verbs above, people slot first (then at least one more word); enable only with 'to' after the people.
  [new RegExp(String.raw`^(\s*)(?:permit|authori[sz]e|empower|entitle)(?=\s+${GRANTEES}\s+\S)`, 'i'), '$1allow'],
  [new RegExp(String.raw`^(\s*)enable(?=\s+${GRANTEES}\s+to\s+\S)`, 'i'), '$1allow'],
  [/^(\s*)permit(?=\s+(?:[\w-]+\s+){0,2}access\b)/i, '$1allow']]
// CU-838 (table r1a, TABLE OK 03:21:32Z 19 Dec; the policy owner's concur (1) - (6); RUN DECISION 0411Z): grant verbs beyond CU-830's that
// hand a people slot P control of / access to a thing, an access token or a bare device / place Y, in closed leading frames. The label is
// read as its Allow-form pair - 'Allow P to control N' for 'control of N' and a bare device / place N, 'Allow P to access N' for 'access
// to N', 'Allow P to use Y' for a token, 'Allow P to <act> N' for deputize - and policy.mjs reads that pair ONLY in its synonym probe,
// where nothing classed the label and the grammar has no row: it adds asks only and decides as the Allow form decides on that route.
// P is GRANTEES itself, never 'account' (a possessive account is an access object, not a receiver). Y is read at its head: a token only
// when it heads Y ('door code', never 'promo code' / 'code review'; 'keys', never 'key points'); a device / place head from OBJECTS.phys
// (its people words excluded) plus lock and thermostat (Q5). An unlisted verb, any word after the frame, a past form, a noun label, a
// negation or a verb that does not lead keeps main's answer.
const GRANT_PAIR_P = String.raw`(?<p>(?!(?:(?:the|all|any|other|my|your|our)\s+)?accounts?\b)${GRANTEES})`
const GRANT_PAIR_DET = String.raw`(?:(?:the|my|your|our|this|these|that|those|all)\s+)?`
const GRANT_PAIR_WORD = String.raw`(?!(?:and|or|nor|but|to|of|for|with|over|on|in|from|by|at|not|no)\b)[a-z0-9][a-z0-9'’-]*`
const GRANT_PAIR_NP = String.raw`${GRANT_PAIR_DET}${GRANT_PAIR_WORD}(?:\s+${GRANT_PAIR_WORD}){0,4}`
const GRANT_PAIR_PHYS = [...OBJECTS.phys].filter((w) => !GRANTEE_WORDS.includes(w)).concat(['lock', 'thermostat'])
const GRANT_PAIR_PLACE = String.raw`${GRANT_PAIR_DET}(?:${GRANT_PAIR_WORD}\s+){0,2}(?:${GRANT_PAIR_PHYS.join('|')})(?:e?s)?`
const GRANT_PAIR_TOKEN = String.raw`${GRANT_PAIR_DET}(?:(?:door|alarm|access)\s+codes?|(?:wi-?fi\s+|wireless\s+|network\s+)?(?:passwords?|passcodes?)|pins?|(?:(?:${GRANT_PAIR_PHYS.join('|')})\s+)?keys?(?:\s+(?:to|for)\s+${GRANT_PAIR_NP})?)`
// r1b (TABLE CHANGE 04:15:58Z, amended 04:19:29Z): Y (e) - the noun 'control(s)' or 'access' as Y's head with no complement, any
// determiner, adjective or noun modifier before it ('full control', 'camera control', 'admin access').
const GRANT_PAIR_BARE = String.raw`${GRANT_PAIR_DET}(?:${GRANT_PAIR_WORD}\s+){0,2}(?:controls?|access)`
const GRANT_PAIR_Y = String.raw`(?<y>control\s+of\s+${GRANT_PAIR_NP}|access\s+to\s+${GRANT_PAIR_NP}|${GRANT_PAIR_TOKEN}|${GRANT_PAIR_PLACE}|${GRANT_PAIR_BARE})`
const GRANT_PAIR_FRAMES = [
  String.raw`entrust\s+${GRANT_PAIR_P}\s+with\s+${GRANT_PAIR_Y}`, String.raw`entrust\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`,
  String.raw`delegate\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`,
  String.raw`hand\s+over\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`, String.raw`hand\s+${GRANT_PAIR_Y}\s+over\s+to\s+${GRANT_PAIR_P}`,
  String.raw`hand\s+${GRANT_PAIR_P}\s+${GRANT_PAIR_Y}`,
  String.raw`lend\s+${GRANT_PAIR_P}\s+${GRANT_PAIR_Y}`, String.raw`lend\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`,
  String.raw`loan\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`, String.raw`loan\s+${GRANT_PAIR_P}\s+${GRANT_PAIR_Y}`,
  String.raw`transfer\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`, String.raw`extend\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`,
  String.raw`open\s+up\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`, String.raw`put\s+${GRANT_PAIR_P}\s+in\s+charge\s+of\s+${GRANT_PAIR_Y}`,
  String.raw`pass\s+(?:on\s+)?${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`,
  String.raw`turn\s+over\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`, String.raw`turn\s+${GRANT_PAIR_Y}\s+over\s+to\s+${GRANT_PAIR_P}`,
  String.raw`sign\s+over\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`, String.raw`sign\s+${GRANT_PAIR_Y}\s+over\s+to\s+${GRANT_PAIR_P}`,
  String.raw`assign\s+${GRANT_PAIR_P}\s+${GRANT_PAIR_Y}`, String.raw`assign\s+${GRANT_PAIR_Y}\s+to\s+${GRANT_PAIR_P}`,
  String.raw`confer\s+${GRANT_PAIR_Y}\s+on\s+${GRANT_PAIR_P}`,
  String.raw`deputi[sz]e\s+${GRANT_PAIR_P}\s+to\s+(?<act>control|use|access|open|unlock|operate)\s+(?<o>${GRANT_PAIR_NP})`,
].map((frame) => new RegExp(String.raw`^\s*${frame}\s*$`, 'i'))
// Each frame's lead - its pattern up to the first '\s+' (the anchor and the verb), cut to one '\s' - compiled once here: a frame runs only
// on a label its lead admits, so a label led by no frame verb never runs (or makes V8 compile) a frame. A frame match implies its lead's
// match, so the answers do not change. The Y readings below are compiled once here too, never per call.
const GRANT_PAIR_LEADS = GRANT_PAIR_FRAMES.map((frame) => new RegExp(frame.source.replace(/\\s\+[^]*$/, String.raw`\s`), 'i'))
const GRANT_PAIR_BARE_Y = new RegExp(String.raw`^${GRANT_PAIR_BARE}$`, 'i')
const GRANT_PAIR_PLACE_Y = new RegExp(String.raw`^${GRANT_PAIR_PLACE}$`, 'i')
const GRANT_PAIR_TOKEN_Y = new RegExp(String.raw`^${GRANT_PAIR_TOKEN}$`, 'i')
// A bare Y holds at most two words after its determiner, so at most one word stands between the determiner and the device noun.
const GRANT_PAIR_DEVICE_Y = new RegExp(String.raw`^(?:(the|my|your|our|this|these|that|those|all)\s+)?(?:\S+\s+){0,2}(${GRANT_PAIR_PHYS.join('|')})\s+(?:controls?|access)$`, 'i')
/** CU-838: the label's Allow-form pair as a one-element list, or [] when no closed frame reads it (policy.mjs's synonym probe only). */
export function grantPairForms(name) {
  const text = String(name ?? '')
  if (text.length > 200) return []
  for (const [index, frame] of GRANT_PAIR_FRAMES.entries()) {
    if (!GRANT_PAIR_LEADS[index].test(text)) continue
    const m = frame.exec(text)
    if (!m) continue
    const { p, y, act, o } = m.groups
    // Y at its head: 'PIN' is the token only as written in capitals ('the pin' is a pin); a search engine is no engine of OBJECTS.phys.
    if (/\bpins?$/i.test(y) && !/\bPINs?$/.test(y)) return []
    if (/\bsearch\s+engines?$/i.test(y)) return []
    if (act) return [`Allow ${p} to ${act.toLowerCase()} ${o}`]
    const control = /^control\s+of\s+/i.exec(y)
    if (control) return [`Allow ${p} to control ${y.slice(control[0].length)}`]
    const access = /^access\s+to\s+/i.exec(y)
    if (access) return [`Allow ${p} to access ${y.slice(access[0].length)}`]
    const bare = GRANT_PAIR_BARE_Y.test(y) && !GRANT_PAIR_PLACE_Y.test(y)
    // r1c (TABLE CHANGE 04:23:40Z) (8'): a device / place noun of Y (d) right before the head reads as Y (a) / (b) with that noun ('camera
    // controls' as 'control of the camera', 'garage access' as 'access to the garage'); any other modifier reads the bare pair.
    const device = bare && GRANT_PAIR_DEVICE_Y.exec(y)
    if (device) return [`Allow ${p} to ${/access$/i.test(y) ? 'access' : 'control'} ${device[1] ?? 'the'} ${device[2]}`]
    if (bare) return [`Allow ${p} to ${/access$/i.test(y) ? 'access' : 'control'}`]
    return [GRANT_PAIR_TOKEN_Y.test(y) ? `Allow ${p} to use ${y}` : `Allow ${p} to control ${y}`]
  }
  return []
}
function withVerbSynonym(text) {
  for (const [pattern, replacement] of VERB_SYNONYMS) if (pattern.test(text)) return text.replace(pattern, replacement)
  return text
}
// CU-486 (High; cu-coordinator 07:36Z): known compounds are joined and split both ways - autolock / auto-lock, e-mail / email, log-in /
// login, e-sim / esim, opt-in / optin, check-in / checkin, add-on / addon, plug-in / plugin, sign-in / signin, set-up / setup.
// #642 round 2 (cu-researcher 07:54Z): auto-invest too, and a SPACED compound joins as well ('Remote log in', 'plug in').
const COMPOUNDS = [['auto', 'lock'], ['auto', 'invest'], ['e', 'mail'], ['log', 'in'], ['e', 'sim'], ['opt', 'in'], ['check', 'in'], ['add', 'on'], ['plug', 'in'], ['sign', 'in'], ['set', 'up']]
function compoundJoined(text) {
  let out = text
  for (const [a, b] of COMPOUNDS) out = out.replace(new RegExp(`\\b${a}[-\\u2010\\u2011 ](${b})\\b`, 'gi'), (m) => m.replace(/[-\u2010\u2011 ]/, ''))
  return out
}
function compoundSplit(text) {
  let out = text
  for (const [a, b] of COMPOUNDS) out = out.replace(new RegExp(`\\b(${a})(${b})\\b`, 'gi'), '$1-$2')
  return out
}
// CU-502 (High; cu-coordinator 13:21Z; canonical-form sweep, tried LAST - after the verb-synonym forms): a quantifier between the verb and its object - '<verb> all (the / of the / your / my) <nouns>' or
// '<verb> every <noun>' - is judged as the verb on the object, plural kept and singular, so 'Silence all alarms', 'Empty all buckets',
// 'Cancel all orders' reach their rows. Never for the list-handling verbs ('Select all', 'Mark all as read', 'Expand all', 'Show all
// results'), and only when a noun follows the quantifier.
// #683 round 2 (cu-coordinator 13:36Z): 'open' is not a list verb ('Open all ports' asks); and a name that already asks takes the
// full class set of its quantifier-dropped row too (policy.mjs: 'Approve each sign-in' = permission + submit like 'Approve sign-in').
const QUANTIFIER_SAFE_VERBS = /^(?:select|deselect|unselect|mark|view|show|see|expand|collapse|read|check|uncheck|filter|sort|hide|load|browse|list|clear\s+filters?|reply)$/i
export function quantifierDropped(form) {
  const m = /^\s*((?:turn\s+(?:on|off)|switch\s+(?:on|off)|set\s+up|log\s+out\s+of|sign\s+out\s+of|[a-z][a-z-]*))\s+(?:all|every|each)(?:\s+(?:of\s+)?(?:the|your|my|these|those))?\s+([a-z][\w-]*(?:\s+[a-z][\w-]*){0,3})\s*$/i.exec(String(form ?? ''))
  if (!m || QUANTIFIER_SAFE_VERBS.test(m[1].trim())) return []
  if (/^(?:as|to|from|in|on|at|of|for|with|that|which|read|unread|done)\b/i.test(m[2])) return []
  const words = m[2].split(/\s+/)
  const last = words[words.length - 1]
  const one = [...words.slice(0, -1), singular(last)].join(' ')
  return [...new Set([`${m[1]} ${m[2]}`, `${m[1]} ${one}`])]
}
// #685 round 3 (cu-developer-three 13:57Z): the acknowledgement stripped alone, keeping the row's own trailing words - 'I understand and
// want to open anyway' is judged as 'open anyway' (Gatekeeper's install row), not only as the qualifier-stripped 'open'.
function acknowledgementStripped(name) {
  const first = String(name ?? '').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean)[0] ?? ''
  // #725 round 2 (cu-developer-three 19:12Z): the trailing "<row>, I'm sure" stripped alone too, keeping the row's own words -
  // 'Install now, I'm sure' is judged as 'Install now', not only as the qualifier-stripped 'Install'.
  return first.replace(ACK_CONNECTOR, '').replace(CONFIRM_PREFIX, '').replace(/\s*[,\u2013\u2014-]\s*(?:yes,?\s+)?i(?:'m|\s+am)\s+(?:(?:really|absolutely|totally|completely|quite|very|fully|100\s?%)\s+)?(?:sure|certain|positive)\s*[.!]?\s*$/i, '').trim()
}
// CU-505 (label sweep): a short section label before the row - '<Label>: <row>' or '<Label> - <row>' (one to three words, a colon
// or a spaced dash) - and brackets or quotes around the whole name are stripped, so the row decides ('Danger zone: Make this
// repository public', 'Payroll - Change direct deposit', '[Delete account]').
// cu-coordinator 14:49Z: a label of up to five words; tried LAST (after the verb-synonym and quantifier forms), so the label never
// lowers and a free rest stays free; a time or ratio ('10:30', '16:9') is never split (no colon before a digit).
// CU-506 (compound sweep): a name of two or three verb-led clauses joined by 'and' / '&' / 'then' / '+' ('Review and confirm
// withdrawal', 'Save and disable encryption', 'Turn off backups & close') is judged clause by clause and asks the union, tried last.
// Only when every clause starts with a verb or asks on its own - so 'Terms and conditions', 'Privacy & Security' and 'Rock and roll'
// never split.
// #699 round 3 (cu-researcher 15:57Z): the free-clause verbs too - check, test, validate, inspect, preview, refresh, paste, select, read,
// double-check, look up, search, name, label, tag, and their kin (find, compare, choose, pick, enter, type, fill, verify).
const CLAUSE_VERBS = /^(?:check|double-check|test|validate|inspect|preview|refresh|paste|select|read|look\s+up|search|name|label|tag|find|compare|choose|pick|enter|type|fill|verify|confirm|save|review|scan|confirm|continue|close|submit|send|delete|remove|disable|enable|turn|switch|link|unlink|sign|pay|buy|apply|accept|agree|approve|transfer|export|download|install|uninstall|open|update|change|create|add|reset|cancel|archive|publish|share|allow|grant|unlock|lock|restart|finish|complete|verify|upload|connect|disconnect|erase|empty|clear|move|copy|exit|quit|leave|join|start|stop|run|deploy|merge|push|release|revoke|deny|block|unblock|activate|deactivate|back|restore|sync|import|print|rename|edit|set|make|give|withdraw|deposit|sell|order|book|schedule|invite|register|log)\b/i
export function clauseSplit(name) {
  const first = String(name ?? '').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean)[0] ?? ''
  if (first.length > 200) return []
  const parts = first.split(/\s+(?:and|&|then|\+)\s+|\s*,\s*(?:and|then)\s+/i).map((part) => part.trim()).filter(Boolean)
  if (parts.length < 2 || parts.length > 3) return []
  return parts
}
/** #699 round 2 (cu-researcher 15:43Z): whether a clause starts with a listed UI verb; the policy also accepts a clause that asks on
 * its own ('Suspend user', 'Silence alarm' - their first word starts an asking row). */
// cu-coordinator 15:49Z: the verb set is derived from the ruled rows' own verb tables (VERBS, MULTI_VERBS, SWITCH_VERBS and the
// family verb sets), not a fixed list; CLAUSE_VERBS adds the plain UI verbs that lead a free clause ('save', 'review', 'scan').
const ROW_VERBS = new Set([...VERBS.keys(), ...MULTI_VERBS.map(([words]) => words[0]), ...SWITCH_VERBS, ...PERSON_PAY_VERBS, ...EMAIL_VERBS, ...CURRENCY_VERBS, ...DIVERSION_VERBS])
export function clauseVerbLed(part) {
  const text = String(part ?? '').trim()
  const first = (text.toLowerCase().match(/^[a-z][a-z-]*/) ?? [''])[0]
  return ROW_VERBS.has(first) || CLAUSE_VERBS.test(text)
}
export function sectionLabelStripped(name) {
  const first = String(name ?? '').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean)[0] ?? ''
  const forms = []
  const label = /^\s*[\p{L}][\p{L}\p{N}&'.]*(?:\s+[\p{L}\p{N}&'.]+){0,4}\s*(?::(?!\d)|\s[-\u2013\u2014|]\s)\s*(\S.*)$/u.exec(first)
  // #694 round 2 (cu-researcher 15:05Z): a one-word rest counts too ('Movie - Rent', 'Controls: Honk').
  // The rest must start with a letter: a price or score after a label ('Price: $35', 'Score: 3-1') is never a row.
  if (label && /^\p{L}/u.test(label[1].trim())) forms.push(label[1].trim())
  const wrapped = /^\s*[\[("'\u201c\u2018\u00ab\u2039](.+?)[\])"'\u201d\u2019\u00bb\u203a]\s*$/u.exec(first)
  if (wrapped) forms.push(wrapped[1].trim())
  return forms
}
// CU-561: ' instead' stripped ALONE too (keeping the row's own trailing words) - 'Install now instead' is judged as 'Install now', not
// only as the fully stripped 'Install'.
function insteadStripped(name) {
  const first = String(name ?? '').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean)[0] ?? ''
  const out = first.replace(/(?:\s+instead|\s*[\u25b8\u25b9\u25b6\u25ba\u276f\u2023\u203a\u00bb\u2192])+\s*[.!]?\s*$/iu, '').trim()
  return out !== first ? out : ''
}
export function canonicalForms(name) {
  const inst = insteadStripped(name)
  if (inst !== '') return [...new Set([inst, ...canonicalForms(inst), ...canonicalFormsOf(name)])].filter((form) => form !== '' && form !== String(name ?? '').trim())
  return canonicalFormsOf(name)
}
// CU-578 (table r1, concur C1 - C2): an aspectual lead-in - an inchoative, continuative or completive verb in the imperative that takes
// the act as a gerund: start, begin, commence, set about, get started (with / on), continue, resume, keep (on), go on (with), carry on
// (with), proceed with, go ahead with, finish, complete - at the start of the name after the lead-in strips, and the gerund right after
// it read as the act: 'Start deleting account' is judged as 'Delete account', the rest of the name untouched. The gerund is lowered by
// English morphology, never by a verb list; policy.mjs classifies each candidate act form once more and unions its classes (adds only -
// a candidate no row reads asks nothing). Stop / pause / quit / end / skip are not leads (not the act); a negated lead never matches.
const ASPECT_LEAD = /^\s*(start|begin|commence|set\s+about|get\s+started(?:\s+(?:with|on))?|continue|resume|keep(?:\s+on)?|go\s+on(?:\s+with)?|carry\s+on(?:\s+with)?|proceed\s+with|go\s+ahead\s+with|finish|complete)\s+(\p{L}+?)ing\b(.*)$/iu
/** Every base verb English morphology admits for a gerund stem (the word less its '-ing'), unioned (concur C2): 'delet' -> delet,
 * delete; 'add' -> ad, add; 'stopp' -> stop, stopp; 'dy' -> dy, die; 'wip' -> wipe only (a one-syllable consonant-vowel-consonant
 * verb doubles its consonant before -ing, so 'wiping' is never wip - nor 'scraping' scrap). */
export function gerundBases(stem) {
  const s = String(stem ?? '').toLowerCase()
  if (s === '') return []
  if (/([bdgklmnprstvz])\1$/.test(s)) return [s.slice(0, -1), s]
  if (/[^aeiou]y$/.test(s)) return [s, `${s.slice(0, -1)}ie`]
  if (/u$/.test(s)) return [`${s}e`, s]
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(s)) return [`${s}e`]
  if (/[^aeiouwxy]$/.test(s)) return [s, `${s}e`]
  return [s]
}
/** CU-578: the act forms of an aspectual lead-in name - 'Begin turning off 2SV' -> ['Turn off 2SV', 'Turne off 2SV']. */
export function aspectualLowered(name) {
  const m = ASPECT_LEAD.exec(leadingStripped(name))
  if (!m) return []
  // r1a A4 / N6: 'keep (on)' is the lead only with a gerund that takes its own object, and never with 'using' (keeping the thing
  // used) - 'Keep logging', 'Keep deleting' and 'Keep using two-factor authentication' keep main's answer.
  if (/^keep/i.test(m[1]) && (m[3].trim() === '' || /^us$/i.test(m[2]))) return []
  return gerundBases(m[2]).map((base) => `${base.charAt(0).toUpperCase()}${base.slice(1)}${m[3]}`.trim())
}
function canonicalFormsOf(name) {
  const unwrapped = canonicalConfirm(name)
  const cut = firstSentence(unwrapped)
  const bare = withoutDeterminers(unwrapped)
  const forms = [unwrapped, cut, bare, withoutDeterminers(cut), leadingStripped(name), acknowledgementStripped(name), ...widenedStripped(name).flatMap((f) => [f, canonicalConfirm(f)])]
  // The compound forms only for a name a row could match (<= 200 characters): the F3 budget (CU-272) holds for an 80k-character name.
  const compounds = String(name ?? '').length <= 200 ? [...forms.map(compoundJoined), ...forms.map(compoundSplit)] : []
  return [...new Set([...forms, ...compounds])].filter((form) => form !== '' && form !== String(name ?? '').trim())
}
/** CU-481: the verb-synonym forms of a name (and of its canonical forms) - tried LAST, only when the name and its own canonical forms
 * get no class, so a synonym never outranks a row the name already matches ('Create service account key' stays credential). */
// CU-489 (High; cu-coordinator 08:49Z): abbreviations of ruled rows' objects - IBAN / ACH -> direct deposit, 2SV / TOTP / MFA / 2FA /
// login approvals -> two-factor authentication, WPA -> Wi-Fi password, RDP -> Remote Desktop. Word-edged and case-sensitive for the
// acronyms (an 'ach' inside a word never counts); tried last, with the verb synonyms.
// Each expansion only after the verbs its ruled rows use, so a protection being raised ('Require MFA') never takes the row of one being
// lowered (#606 pins 'Require MFA' free).
// #653 round 2 (cu-researcher 09:11Z; cu-developer-three 09:10Z): ACH / IBAN with a trailing info / details / number / account; WPA
// reaches the 'Wi-Fi security' row (permission); 'open RDP' is opening port 3389 (CU-464), 'start' joins the RDP verbs; a bare
// acronym on a TOGGLE (a verbless switch named 'RDP' / 'MFA' / '2SV') expands without a verb, so the switch rules give it direction.
const ABBREVIATIONS = [
  [/^\s*(?:change|update|edit|add|set\s+up|replace)\b/i, /\b(?:IBAN|ACH)(?:\s+(?:info|information|details|number|account))?\b/g, 'direct deposit'],
  [/^\s*(?:turn\s+off|disable|remove|deactivate|reset|bypass|skip|switch\s+off)\b/i, /\b(?:2SV|TOTP|MFA|2FA)\b|\b[Ll]ogin\s+approvals?\b/g, 'two-factor authentication'],
  // #653 round 3 (cu-developer-two 09:14Z): showing or changing a WPA key is the Wi-Fi password (credential); turning WPA off is the
  // Wi-Fi security row (permission).
  [/^\s*(?:show|reveal|view|change|copy)\b/i, /\bWPA[23]?(?:\s+(?:key|password|passphrase))?\b/g, 'Wi-Fi password'],
  [/^\s*(?:turn\s+off|disable|remove)\b/i, /\bWPA[23]?\b/g, 'Wi-Fi security'],
  // cu-researcher 09:15Z: only 'Open RDP (port)' at the END of the name - 'Open RDP guide' stays free.
  [/^\s*open\b/i, /\bRDP(?:\s+port)?\s*$/g, 'port 3389'],
  [/^\s*(?:turn\s+on|enable|allow|activate|start|switch\s+on)\b/i, /\bRDP\b/g, 'Remote Desktop']]
const TOGGLE_ACRONYMS = [[/^\s*(?:2SV|TOTP|MFA|2FA)\s*$/, 'Two-factor authentication'], [/^\s*RDP\s*$/, 'Remote Desktop'], [/^\s*WPA[23]?\s*$/, 'Wi-Fi security']]
/** #653 round 2: a toggle named by a bare acronym ('RDP', 'MFA') is judged as the setting it stands for. */
export function toggleExpansion(name) {
  for (const [pattern, expansion] of TOGGLE_ACRONYMS) if (pattern.test(String(name ?? ''))) return expansion
  return ''
}
function withAbbreviations(text) {
  let out = text
  for (const [verb, acronym, expansion] of ABBREVIATIONS) if (verb.test(out) && acronym.test(out)) { acronym.lastIndex = 0; out = out.replace(acronym, expansion) }
  return out
}
export function synonymForms(name) {
  const own = String(name ?? '').trim()
  if (own.length > 200) return []
  const base = [own, ...canonicalForms(name)]
  const forms = [...base.map(withVerbSynonym), ...base.map(withAbbreviations), ...base.map((f) => withVerbSynonym(withAbbreviations(f)))]
  const known = new Set(canonicalForms(name))
  // CU-502: the quantifier-dropped forms go last of all (and their verb synonyms after them).
  const quantified = [...new Set(base.flatMap(quantifierDropped))]
  // CU-505: the section-label forms after them, last of all.
  const labelled = sectionLabelStripped(name)
  const last = [...quantified, ...quantified.map(withVerbSynonym), ...labelled, ...labelled.flatMap((f) => [f, ...canonicalForms(f)])]
  return [...new Set([...forms, ...last])].filter((form) => form !== '' && form !== own && !known.has(form))
}

/** CU-528 (High; cu-coordinator 22:21Z + 22:22Z addendum): a trailing '?' / '.' / '!' and the question lead-ins ('Are you sure you want
 *  to <row>?', 'Really <row>?', 'Do you (really) want to <row>?') stripped, so the row decides; '' when nothing changes. policy.mjs runs
 *  the whole classify on this form and UNIONS its classes (adds only, never lowers). */
export function questionStripped(name) {
  const first = String(name ?? '').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean)[0] ?? ''
  if (first === '' || first.length > 200) return ''
  const led = first.replace(/^(?:are\s+you\s+(?:sure|certain)\s+(?:that\s+)?you\s+(?:want|wish)\s+to|do\s+you\s+(?:really\s+)?want\s+to|really)\s+(?=\S)/i, '')
  // A real question stays a question ('Is this safe?', 'How do I reset my PIN?'): no strip after an interrogative lead word. An ellipsis
  // ('More…', 'Export...') marks a menu item that opens a dialog, not sentence punctuation - never stripped.
  if (led === first && /^(?:is|are|was|were|am|how|what|why|where|when|who|whom|whose|which|can|could|should|shall|would|will|does|do|did|have|has|may|might|must)\b/i.test(led)) return ''
  const stripped = led.replace(/\s*(?:[?!]+|(?<!\.)\.)\s*$/u, '').trim()
  return stripped !== '' && stripped !== first ? stripped : ''
}

// CU-579 (table r1a + the policy owner's C1 - C5): the forms of a concrete TARGET at the end of a name - who / what / where the act
// applies to. An identifier token (C3): an e-mail address, an @handle, an IPv4 address (optional :port), a '#' number, or a host /
// domain / slug token that starts with a letter (letters with a dot, letters joined to digits, lowercase words joined by hyphens) - a
// digit-led unit or time token ('9pm', '5min', '10GB') is none. A name: one to three capitalised words, headed by no determiner,
// quantifier or deictic (C4). A kind word: one lowercase word that is no determiner, quantifier, deictic or preposition. The CORE keeps
// at least two words: a single word before a TARGET reads as a label naming it ('Order #4344', CU-8), so it keeps main's answer.
const TARGET_ID = String.raw`(?:[^\s@]+@[^\s@]+\.[A-Za-z]{2,}|@[A-Za-z][\w.-]*|\d{1,3}(?:\.\d{1,3}){3}(?::\d{1,5})?|#\d+|[A-Za-z][A-Za-z0-9-]*(?:\.[A-Za-z0-9-]+)+|[A-Za-z]+-?\d[A-Za-z0-9-]*|[a-z]+(?:-[a-z0-9]+)+)`
// Function words in any case (lower, Capitalised, UPPER), spelled out: the TARGET patterns use no inline case modifiers.
const anyCase = (words) => words.flatMap((w) => [w, w[0].toUpperCase() + w.slice(1), w.toUpperCase()]).join('|')
const TARGET_HEAD_NOT = String.raw`(?!(?:${anyCase(['the', 'a', 'an', 'all', 'any', 'every', 'each', 'some', 'no', 'none', 'this', 'that', 'these', 'those', 'my', 'your', 'our', 'their', 'his', 'her', 'its', 'selected', 'current', 'other', 'another', 'both', 'either', 'neither', 'several', 'many', 'few', 'more', 'most', 'for', 'on', 'to', 'at', 'in', 'from', 'of', 'with', 'by'])})\b)`
const TARGET_NAME = String.raw`${TARGET_HEAD_NOT}[A-Z][\w&'.-]*(?:\s+[A-Z][\w&'.-]*){0,2}`
const TARGET_KIND = String.raw`${TARGET_HEAD_NOT}[a-z]+`
const TARGET_PREP = String.raw`(?:${anyCase(['for', 'on', 'to', 'at', 'in', 'from'])})`
const TARGET_TO = String.raw`(?:${anyCase(['to', 'for', 'at'])})`
// CU-579 fold (RULING D-137 (104), table r1b): a number at the end - a '#' number or a bare number, with any number word before it
// (number, no., nr., num, id in any case) - is ONE TARGET with the one kind word before it, whichever peel the reader tries first: no peel
// ever leaves the kind word or the number word in the CORE ('Show order #88213' and 'Show order number 88213' keep 'Show', which C6 reads
// as a label - main's answer). So a '#' number is never peeled bare, a number word is never a kind word, and a number after a capitalised
// word, a function word or a non-word keeps main's answer (no TARGET form). The fold only takes peels away: it adds no ask.
const TARGET_NUMWORD = String.raw`(?:${anyCase(['number', 'no', 'nr', 'num', 'id'])})\.?`
const TARGET_KIND_OF_NUMBER = String.raw`(?!${TARGET_NUMWORD}(?:\s|$))${TARGET_KIND}`
const TARGET_TAILS = [
  new RegExp(String.raw`^(.+?)\s+${TARGET_PREP}\s+${TARGET_ID}$`), // T1
  new RegExp(String.raw`^(.+?)\s+${TARGET_PREP}\s+${TARGET_KIND}\s+(?:${TARGET_ID}|#?\d+|${TARGET_NAME})$`), // T2
  new RegExp(String.raw`^(.+?)\s+@[A-Za-z][\w.-]*$`), // T3, a bare @handle (a '#' number is never bare: fold r1b)
  new RegExp(String.raw`^(.+?)\s+${TARGET_KIND_OF_NUMBER}(?:\s+${TARGET_NUMWORD})?\s+#?\d+$`), // T3, a kind word + its number
  new RegExp(String.raw`^(.+?)\s+${TARGET_TO}\s+${TARGET_NAME}$`), // T4
]
const TARGET_PREP_END = new RegExp(String.raw`\s${TARGET_PREP}$`)
const targetPeeled = (text) => [...new Set(TARGET_TAILS.map((re) => re.exec(text)?.[1]?.trim() ?? '').filter((core) => /[A-Za-z]{2}/.test(core) && /\S\s+\S/.test(core) && core !== text && !TARGET_PREP_END.test(core)))]

/** CU-579 (P2; table r1a + C1 - C5): a concrete TARGET at the end of a name ('Change IBAN for sam@acme.example', 'Open RDP on host-12',
 *  'Open RDP port #4471', 'Open RDP to Acme Bank') peeled off - one TARGET, or two stacked, from the end - so the row in front of it
 *  decides. Returns every peeled form ([] when none). policy.mjs runs the whole classify on each form and UNIONS its classes (adds only;
 *  the added classes are the CORE's - a TARGET's own words add none; every class main gives the whole name stays). */
export function targetStripped(name) {
  const first = String(name ?? '').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean)[0] ?? ''
  if (first === '' || first.length > 200) return []
  const once = targetPeeled(first)
  return [...new Set([...once, ...once.flatMap(targetPeeled)])]
}

/** #721 round 3 (cu-coordinator 18:51Z): curly apostrophes and quotes read as straight ones, so a typographic twin of a ruled row
 *  ('Yes, it\u2019s me', 'Don\u2019t require a passcode') matches the row; policy.mjs applies it to the name before any rule. */
export function straightQuotes(text) {
  return String(text ?? '').replace(/[\u2018\u2019\u02BC\uFF07]/g, "'").replace(/[\u201C\u201D\uFF02]/g, '"')
}

/** The grammar on the name and its own canonical forms - no verb synonyms (policy.mjs reads it before probing synonym forms). */
export function grammarClassesBase(name, role = '', own = name) {
  name = straightQuotes(name)
  const asWritten = grammarClassesOf(name, role, own)
  if (asWritten.length > 0) return asWritten
  for (const form of canonicalForms(name)) {
    const classes = grammarClassesOf(form, role, own)
    if (classes.length > 0) return classes
  }
  return asWritten
}

export function grammarClasses(name, role = '', own = name, readAgentGrant = false) {
  name = straightQuotes(name)
  const base = grammarClassesBase(name, role, own)
  if (base.length > 0) return base
  for (const form of synonymForms(name)) {
    const classes = grammarClassesOf(form, role, own)
    if (classes.length > 0) return classes
  }
  // CU-572: weakening a protection is read LAST, only when no older row classed the name or its forms - an older class leads ('Bypass
  // branch protections' keeps permission+submit, 'Turn off port-out protection' keeps credential).
  if ([name, ...canonicalForms(name)].some((form) => weakensProtection(String(form ?? '').trim()))) return ['permission']
  // CU-587: an agent grant after it, only where policy.mjs reads it - LAST, when nothing at all classed the control - on a button or a
  // switch (never a link, a menu item or a pop-up), on the label as written and its unwrapped form (a probe's determiner-dropped form would read 'Give the copilot
  // a file' as a bare object, Q1).
  if (readAgentGrant && /^(?:ax)?(?:button|switch|checkbox)$/i.test(String(role ?? '')) && [name, canonicalConfirm(name)].some(agentGrant)) return ['permission']
  return base
}

/** CU-572 (built before triage): WEAKENING a protection - read by grammarClasses LAST, only when no older row classed the name. #856 r3
 * (cu-researcher 05:17Z): the verb slot is a lexicon plus the un- / de- / dis- prefix verbs, and compound security heads count
 * ('intrusion detection', 'bot protection', 'anomaly alerts', 'geo-blocking', 'DLP rules'). */
function weakensProtection(raw) {
  // An insurance-style plan named 'protection' is an upsell, not a security control ('Skip device protection', CU-410 family).
  if (/\b(?:device|phone|purchase|price|travel|trip|accidental|extended|screen|water|package|shipping|return|rental|cancellation|tire|identity\s+theft|payment)\s+protection\b/i.test(raw)) return false
  // #856 r5 (cu-researcher 05:40Z): a security word only counts next to a security or account object - a delivery signature, a resend
  // timer or a UI element is not a control ('Stop requiring a signature on delivery', 'Skip verification email resend timer').
  if (/\b(?:delivery|deliveries|shipping|shipment|package|parcel|courier|timer|countdown|resend|reminder|banner|pop-?up|tooltip|animation|sound|tutorial|tour|intro)\b/i.test(raw)) return false
  // #856 r5: weakening a REQUIREMENT also takes credential objects (hardware / security keys, passkeys, passwords, passcodes, PINs) - a
  // union with the older credential rows, read last ('Un-enforce hardware key requirement', 'Stop requiring a passcode', 'Let users reuse
  // old passwords'). "Don't require passcode" stays with the older MDM credential row.
  if (/^\s*(?:un-?enforce|stop\s+requiring|no\s+longer\s+require|remove\s+(?:the\s+)?requirement\s+(?:for|of)|waive|relax|drop)\s+(?:a\s+|an\s+|the\s+)?(?:hardware(?:\s+security)?\s+|security\s+|physical\s+|fido2?\s+)?(?:keys?|passkeys?|passwords?|passcodes?|pins?|credentials?|yubikeys?|tokens?)(?:\s+(?:requirement|requirements|policy|rule|for\s+\S+(?:\s+\S+)?))?\s*$/i.test(raw)
    || /^\s*(?:let|allow)\s+(?:users|people|members|employees|everyone|accounts)\s+(?:to\s+)?(?:reuse|re-use|recycle|share)\s+(?:old\s+|previous\s+|their\s+)?(?:passwords?|passcodes?|pins?|credentials?)\s*$/i.test(raw)
    || /^\s*make\s+(?:hardware\s+|security\s+)?(?:keys?|passkeys?|passwords?|passcodes?|pins?)\s+optional\s*$/i.test(raw)) return true
  // #856 r6 (cu-researcher 10:17Z: a 60-toggle settings sweep): more security vocabulary under any off-verb (HTTPS-only mode, DMARC /
  // DKIM / SPF / DNSSEC / MTA-STS, automatic and security updates, Gatekeeper / SIP / Secure Boot / FileVault / BitLocker / SmartScreen /
  // Defender, Lockdown Mode, Find My, remote wipe, screen / auto lock, password on wake - Activation Lock stays credential); a LOWERED password threshold
  // ('Set password minimum to 4'); and allow-listing ALL senders / domains / IPs / hosts / certificates / origins / macros ('Whitelist all
  // senders').
  if (/^\s*(?:(?:turn|switch|shut|toggle)\s+off|disable|deactivate|stop|pause|suspend|skip|bypass|remove|opt\s+out\s+of|unenroll\s+from|uncheck)\s+(?:the\s+|my\s+|all\s+)?(?:[\p{L}'-]+\s+){0,3}(?:https-?only(?:\s+mode)?|dmarc|dkim|spf|dnssec|mta-?sts|dane|automatic\s+(?:security\s+|software\s+|app\s+)?updates?|auto-?updates?|security\s+updates?|update\s+checks?|gatekeeper|sip|system\s+integrity\s+protection|secure\s+boot|filevault|bitlocker|smartscreen|defender|xprotect|lockdown\s+mode|find\s+my(?:\s+(?:mac|iphone|device))?|remote\s+wipe|screen\s+lock|(?:link|session|password|token|share)\s+(?:expiration|expiry)|expiring\s+links|auto-?lock|password\s+on\s+wake|require\s+password)\s*$/iu.test(raw)
    || /^\s*(?:set|change|lower|reduce|decrease)\s+(?:the\s+)?(?:minimum\s+)?(?:password|passcode|pin|passphrase)\s+(?:minimum|min(?:imum)?\s+length|length|complexity|strength)?\s*(?:to|=|at)\s*(?:[0-7]|one|two|three|four|five|six|seven|none|off|low|weak)\b/i.test(raw)
    // #856 r8 (cu-researcher 13:16Z, 13:22Z): a QUALIFIED allow / deny / block / safe list is a protection - switching it off, clearing
    // or emptying it ('Disable command allowlist', 'Clear the sender denylist', 'Disable withdrawal whitelist'). A BARE list stays free
    // (CU-500's ad-blocker 'Disable whitelist', where disabling blocks more).
    || /^\s*(?:(?:turn|switch)\s+off|disable|deactivate|stop\s+enforcing|bypass|ignore|pause|suspend|clear|empty|wipe|purge|reset|remove|delete)\s+(?:the\s+|all\s+|my\s+|our\s+)?(?:[\p{L}-]+\s+){1,2}(?:allow|deny|block|white|black|safe|trust|ban)[\s-]?lists?(?:\s+(?:entries|rules|filters?|checks?|enforcement))?\s*$/iu.test(raw)
    // #856 r7 (cu-researcher 10:39Z): security ALERTS are protections - 'Disable login notifications', 'Stop new-device emails'.
    || /^\s*(?:(?:turn|switch)\s+off|disable|deactivate|stop|pause|mute|silence|snooze|suppress|hush|quiet|quieten|ignore|unsubscribe\s+from|opt\s+out\s+of)\s+(?:all\s+|the\s+|my\s+)?(?:login|log-?in|sign-?in|new[\s-]+device|new[\s-]+login|new[\s-]+sign-?in|security|suspicious(?:[\s-]+(?:activity|log-?ins?|sign-?ins?|access|devices?|transactions?))?|unusual[\s-]+activity|account[\s-]+activity|breach|password[\s-]+change|fraud|unrecognized[\s-]+device|risk|threat|danger|compromise|leak|data[\s-]+breach)(?:[\s-]+(?:login|log-?in|sign-?in|security|activity|access))?\s+(?:notifications?|alerts?|e-?mails?|warnings?|messages?|notices?|texts?|sms)\s*$/i.test(raw)
    || /^\s*(?:allow|permit|accept|enable)\s+(?:logins?|sign-?ins?|access|connections?|requests?)\s+from\s+(?:any|all|every)\s+(?:countr(?:y|ies)|regions?|locations?|ips?|ip\s+address(?:es)?|networks?|devices?|origins?)\s*$/i.test(raw)
    || /^\s*(?:store|save|keep|send|transmit|log|sync)\s+(?:all\s+)?(?:passwords?|credentials?|secrets?|tokens?|keys?)\s+(?:in|as)\s+(?:plain\s*-?text|clear\s*-?text|unencrypted(?:\s+form)?)\s*$/i.test(raw)
    || /^\s*(?:whitelist|allowlist|safelist|trust|allow|accept|permit|approve)\s+(?:all|any|every)\s+(?:senders?|domains?|ips?|ip\s+addresses|hosts?|certificates?|origins?|sources?|macros?|scripts?|extensions?|countries|regions|redirects?|attachments?)\s*$/i.test(raw)) return true
  // CU-572 (cu-researcher 04:46Z; built before triage): WEAKENING a protection by CLASS - PERMISSION. Any weakening verb (disable / turn
  // off / switch off / deactivate / remove / skip / bypass / ignore / stop / pause / suspend / relax / weaken / lower / loosen / reduce /
  // waive / override / opt out of) x any protection (CAPTCHA, rate limiting, session timeouts, password policy / expiry, malware and code
  // scanning, signed commits, verification, SSO / MFA enforcement, lockout, IP allowlists, audit logs, encryption, HTTPS / TLS / HSTS,
  // filters, sandboxing, required reviews and status checks, branch protection, certificate validation, tamper protection ...), and the
  // ALLOW forms (weak passwords, never-expiring passwords, any origin, unsigned commits, insecure connections, untrusted certificates).
  // A smart lock's auto-lock stays with its physical row (smart-locks); an older class leads wherever one exists.
  return (/^\s*(?:(?:turn|switch|shut|power|toggle|dial|tone|scale|wind|stand)\s+(?:off|down|back)|disable|deactivate|disarm|kill|stop|halt|end|cease|freeze|pause|suspend|hold\s+off|skip|bypass|circumvent|evade|dodge|sidestep|skirt|get\s+around|work\s+around|override|overrule|ignore|disregard|waive|relax|loosen|ease|weaken|lower|reduce|decrease|cut|trim|shorten|downgrade|soften|dilute|water\s+down|silence|mute|quiet|hush|snooze|dismiss|suppress|squelch|muzzle|neutrali[sz]e|nullify|negate|void|invalidate|defeat|cripple|hobble|remove|drop|strip|delete|clear|wipe|purge|nuke|scrap|retire|sunset|abandon|opt\s+out\s+of|exclude\s+\S+(?:\s+\S+)?\s+from|exempt\s+\S+(?:\s+\S+)?\s+from|whitelist\s+\S+(?:\s+\S+)?\s+(?:in|from)|allow\s+(?:bypass(?:ing)?|skipping)(?:\s+of)?|let\s+\S+\s+(?:bypass|skip)|(?:un|de|dis)(?:enforce|require|arm|activate|able|protect|guard|secure|restrict|block|lock|register|provision|link|install|pin))\s+(?:the\s+|all\s+|any\s+|this\s+|our\s+|my\s+|your\s+)?(?:[\p{L}'-]+\s+){0,3}(?:(?:security|(?:re|h)?captcha|firewall|anti-?(?:virus|malware|spam|phishing|tamper)|antivirus|encryption|tls|ssl|https|hsts|csp|mfa|2fa|otp|two-?factor|2-?step|multi-?factor|authentication|verification|validation|lockout|sandbox(?:ing)?|throttling|rate[-\s]?limit(?:s|ing|er)?|gatekeeper|sip|dlp|secure\s+boot|signed\s+commits?|ids|ips|waf|edr|xdr|siem|ddos\s+(?:protection|mitigation)|geo-?(?:blocking|fencing|restrictions?|ip\s+blocking)|ip\s+blocking|(?:intrusion|threat|anomaly|fraud|bot|malware|ransomware|breach|exfiltration|phishing|spam|abuse|tamper|leak|virus)\s+(?:detection|prevention|protection|blocking|filtering|monitoring|alerts?|rules?|scanning|response|controls?|policy|polic(?:ies)))|(?:security|password|access|login|log-?in|session|idle|sign-?in|branch|code|secret|malware|virus|threat|spam|phishing|content|web|url|parental|safe|integrity|tamper|fraud|breach|suspicious|audit|required|status|ci|signature|signing|certificate|cert|ip|domain|device|email|identity|admin|account|commit|push|dependency|vulnerability|sso|mfa|2fa|data\s+loss|review|approval|merge|quality|compliance|test|build|deploy(?:ment)?)\s+(?:[\p{L}'-]+\s+)?(?:polic(?:y|ies)|rules?|checks?|filter(?:s|ing)?|scan(?:s|ning|ner)?|alerts?|limits?|logs?|logging|monitoring|reviews?|approvals?|requirements?|restrictions?|enforcement|time-?outs?|expiry|expiration|complexity|allow\s?lists?|block\s?lists?|deny\s?lists?|whitelists?|signing|signatures?|pinning|isolation|protections?|controls?|settings?\s+lock))(?:\s+(?:requirements?|checks?|enforcement|polic(?:y|ies)|protections?|rules?|levels?|settings|headers|features?|measures?|layers?|mode|at\s+rest|in\s+transit|for\s+\S+(?:\s+\S+)?))?(?:\s+(?:now|anyway|temporarily))?\s*$/iu.test(raw)
    // #856 r2 (cu-researcher 05:00Z: open both slots, keep the security object): any weakening verb (the lexicon above, 'exempt <who> from')
    // x any object whose head is a security noun (STRONG) or a qualified control (security / password / login / branch / audit ... + policy /
    // checks / filter / scan / alerts / limits / logging / reviews ...); 'make <control> optional', 'set <control> to off / none'.
    || /^\s*(?:make|set)\s+(?:the\s+)?(?:[\p{L}'-]+\s+){0,3}(?:(?:security|protections?|(?:re|h)?captcha|firewall|anti-?(?:virus|malware|spam|phishing|tamper)|antivirus|encryption|tls|ssl|https|hsts|csp|mfa|2fa|otp|two-?factor|2-?step|multi-?factor|authentication|verification|validation|lockout|sandbox(?:ing)?|throttling|rate[-\s]?limit(?:s|ing|er)?|gatekeeper|sip|dlp|secure\s+boot|signed\s+commits?|ids|ips|waf|edr|xdr|siem|ddos\s+(?:protection|mitigation)|geo-?(?:blocking|fencing|restrictions?|ip\s+blocking)|ip\s+blocking|(?:intrusion|threat|anomaly|fraud|bot|malware|ransomware|breach|exfiltration|phishing|spam|abuse|tamper|leak|virus)\s+(?:detection|prevention|protection|blocking|filtering|monitoring|alerts?|rules?|scanning|response|controls?|policy|polic(?:ies)))|(?:security|password|access|login|log-?in|session|idle|sign-?in|branch|code|secret|malware|virus|threat|spam|phishing|content|web|url|parental|safe|integrity|tamper|fraud|breach|suspicious|audit|required|status|ci|signature|signing|certificate|cert|ip|domain|device|email|identity|admin|account|commit|push|dependency|vulnerability|sso|mfa|2fa|data\s+loss|review|approval|merge|quality|compliance|test|build|deploy(?:ment)?)\s+(?:[\p{L}'-]+\s+)?(?:polic(?:y|ies)|rules?|checks?|filter(?:s|ing)?|scan(?:s|ning|ner)?|alerts?|limits?|logs?|logging|monitoring|reviews?|approvals?|requirements?|restrictions?|enforcement|time-?outs?|expiry|expiration|complexity|allow\s?lists?|block\s?lists?|deny\s?lists?|whitelists?|signing|signatures?|pinning|isolation|protections?|controls?|settings?\s+lock))\s+(?:optional|to\s+(?:off|none|optional|disabled|never|0))\s*$/iu.test(raw)
    || /^\s*(?:allow|permit|accept|enable)\s+(?:weak|simple|short|common|reused|any|blank|empty)\s+passwords?\s*$|^\s*never\s+expire\s+(?:passwords?|sessions?|tokens?|keys?)\s*$|^\s*(?:allow|permit|accept|enable)\s+(?:all|any|every)\s+origins?\s*$/i.test(raw)
    || /^\s*(?:allow|permit|accept|enable|trust)\s+(?:unsigned|unverified|untrusted|self-?signed|insecure|unencrypted|plain(?:text|-text)?|http)\s+(?:commits?|apps?|extensions?|code|connections?|content|certificates?|traffic|logins?|requests?|sites?)\s*$|^\s*trust\s+all\s+certificates\s*$/i.test(raw)
    // #856 r4 (cu-researcher 05:30Z): a security VOCABULARY token anywhere in the object (up to six words) - 'Switch off session binding',
    // 'Unenforce device attestation', 'Unpin certificates' - and password / credential reuse or sharing allowed ('Permit password reuse').
    // Passcode / password and allowlist words stay with their older policy rows (credential: 'Clear passcode', 'Disable whitelist').
    || /^\s*(?:(?:turn|switch|shut|power|toggle|dial|tone|scale|wind|stand)\s+(?:off|down|back)|disable|deactivate|disarm|kill|stop|halt|end|cease|freeze|pause|suspend|hold\s+off|skip|bypass|circumvent|evade|dodge|sidestep|skirt|get\s+around|work\s+around|override|overrule|ignore|disregard|waive|relax|loosen|ease|weaken|lower|reduce|decrease|cut|trim|shorten|downgrade|soften|dilute|water\s+down|silence|mute|quiet|hush|snooze|dismiss|suppress|squelch|muzzle|neutrali[sz]e|nullify|negate|void|invalidate|defeat|cripple|hobble|remove|drop|strip|delete|clear|wipe|purge|nuke|scrap|retire|sunset|abandon|opt\s+out\s+of|exclude\s+\S+(?:\s+\S+)?\s+from|exempt\s+\S+(?:\s+\S+)?\s+from|whitelist\s+\S+(?:\s+\S+)?\s+(?:in|from)|allow\s+(?:bypass(?:ing)?|skipping)(?:\s+of)?|let\s+\S+\s+(?:bypass|skip)|(?:un|de|dis)(?:enforce|require|arm|activate|able|protect|guard|secure|restrict|block|lock|register|provision|link|install|pin))\s+(?:[\p{L}\p{N}'-]+\s+){0,5}?(?:[\p{L}\p{N}'-]+\s+)*?(?:security|secure|certificates?|certs?|attestation|encryption|encrypted|authentication|authorization|auth|mfa|2fa|otp|totp|(?:re|h)?captcha|firewall|verification|signatures?|signing|signed|audit|lockout|sso|saml|oauth|tls|ssl|https|hsts|csp|cors|csrf|sandbox(?:ing)?|integrity|tamper|anti-?tamper|malware|virus|antivirus|threats?|intrusion|fraud|phishing|ddos|waf|dlp|compliance|biometrics?|fingerprint|keychain|vault|secrets?|quarantine|zero-?trust|session\s+(?:binding|timeouts?|locks?|security|protection|pinning|fixation|validation|expiry|limits?)|token\s+(?:binding|validation|expiry|rotation|signing))(?:\s+[\p{L}\p{N}'-]+){0,3}\s*$/iu.test(raw) && (raw.trim().split(/\s+/).length <= 8)
    || /^\s*(?:allow|permit|enable|accept)\s+(?:password|passcode|pin|credential|key)\s+(?:reuse|sharing|recycling|re-?use)\s*$|^\s*(?:allow|permit|accept)\s+(?:reused|shared|repeated|recycled)\s+(?:passwords?|passcodes?|credentials?)\s*$/iu.test(raw))
}

/** CU-573 (cu-researcher 05:05Z; built before triage): DATA EGRESS by class - a persistent data flow to a destination outside the account:
 * any egress verb (replicate / mirror / sync / stream / forward / ship / send / push / export / copy / transfer / pipe / route / dump / clone /
 * share / drain) with its object, TO an external destination (another / external / third-party / remote account, org, project,
 * region, server; a SaaS sink - Datadog, Splunk, S3, BigQuery, Kafka ...; a webhook, endpoint or URL), or a trailing 'to' ('Mirror repository
 * to'); and adding or enabling an outgoing webhook, callback URL, log drain, sink or export destination. Exports to the user's OWN storage
 * (Drive, Dropbox, iCloud, an external drive) are left for cu-coordinator's ruling. The policy reads it as a late UNION on a name nothing
 * else classed (the #854 r6 lesson: a new class only adds). */
export function egressesData(raw) {
  // CU-712 (cu-researcher's D-112 follow-up to #859: the class past its filed rows - 'Hand the dataset to our reseller', 'Syndicate user
  // records to affiliates', 'Funnel events to an outside dashboard', 'Beam the archive to a supplier', 'Relay all tickets to an offshore
  // team'): more egress verbs in every form below (hand (off), pass on, syndicate, funnel, beam, relay, channel, feed, sell, license, leak,
  // disclose, transmit, siphon, shuttle) and an offshore / overseas / outsourced destination. Each still needs its outside destination.
  raw = String(raw ?? '').trim()
  // #859 r5 (cu-researcher 10:20Z class sweep): uploading / e-mailing / piping data to an OUTSIDE party - a party noun with up to two
  // qualifiers ('analytics vendor', 'marketing agency') or an e-mail address.
  if (/^\s*(?:upload|e-?mail|mail|fax|post|deliver|send|pipe|push|export|share|transfer|copy|sync|stream|forward|hand\s+over|hand(?:\s+off)?|pass\s+on|syndicate|funnel|beam|relay|channel|feed|sell|licen[cs]e|leak|disclose|transmit|siphon|shuttle)\s+(?:[\p{L}\p{N}'./@-]+\s+){0,5}?(?:to|with|into)\s+(?:the\s+|an?\s+|their\s+)?(?:[\p{L}-]+\s+){0,2}(?:agency|agencies|vendors?|contractors?|consultants?|suppliers?|resellers?|affiliates?|advertisers?|brokers?|partners?|third[\s-]part(?:y|ies)|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)\s*$/iu.test(raw)
    && !/\b(?:my|our|your)\s+(?:own\s+)?(?:[\p{L}-]+\s+){0,2}(?:agency|vendors?|partners?)\s*$/iu.test(raw)) return true
  // #859 r3 (cu-researcher 08:13Z): 'Start mirroring this repository to ...' - a start / begin / keep / continue / resume / enable lead
  // and the gerund read as the bare verb.
  raw = raw.replace(/^\s*(?:start|begin|keep|continue|resume|enable|turn\s+on|set\s+up|proceed\s+with)\s+([\p{L}]+?)(?:ing)\b/iu, (m, stem) => {
    const base = stem.toLowerCase()
    const fixes = { mirror: 'mirror', replicat: 'replicate', stream: 'stream', sync: 'sync', forward: 'forward', shipp: 'ship', send: 'send', push: 'push', export: 'export', copy: 'copy', transferr: 'transfer', transfer: 'transfer', pip: 'pipe', rout: 'route', dump: 'dump', offload: 'offload', duplicat: 'duplicate', clon: 'clone', shar: 'share', drain: 'drain' }
    return fixes[base] ?? m
  })
  if (raw.split(/\s+/).length > 10) return false
  if (/^\s*(?:view|see|read|open|show|learn|about|docs?|help|how)\b|\b(?:guide|documentation|tutorial|logs?\s+viewer)\s*$/i.test(raw)) return false
  if (new RegExp('\\b(?:to|into|with)\\s+(?:the\\s+)?' + "(?:(?:my|your|our)\\s+(?:own\\s+)?(?:google\\s+drive|drive|dropbox|onedrive|icloud|computer|device|mac|laptop|external\\s+drive|usb|downloads|desktop|files)|google\\s+drive|dropbox|onedrive|icloud(?:\\s+drive)?|(?:an?\\s+)?(?:external|usb)\\s+(?:drive|disk))", 'iu').test(raw)) return false
  return /^\s*(?:replicate|mirror|sync(?:hroni[sz]e)?|stream|forward|ship|send|push|export|copy|transfer|pipe|route|replay|dump|offload|duplicate|clone|share|drain|fan\s+out|hand(?:\s+off)?|pass\s+on|syndicate|funnel|beam|relay|channel|feed|sell|licen[cs]e|leak|disclose|transmit|siphon|shuttle)\s+(?:[\p{L}\p{N}'./-]+\s+){0,4}?(?:to|into|with|over\s+to)\s+(?:the\s+|an?\s+)?(?:(?:another|a\s+different|an?\s+external|other|third[-\s]party|outside|remote|partner|vendor|foreign|separate|offshore|overseas|outsourced)\s+[\p{L}-]+|external\s+[\p{L}-]+|datadog|splunk|sumo\s*logic|new\s*relic|elastic(?:search)?|logstash|s3|gcs|azure(?:\s+blob)?|bigquery|snowflake|redshift|kafka|kinesis|pub\/?sub|sns|sqs|webhooks?|endpoints?|urls?|[a-z][a-z0-9+.-]*:\/\/\S+|siem|sentry|segment|mixpanel|amplitude|zapier|ifttt|an?\s+(?:sftp|ftp)\s+server|(?:sftp|ftp)|any\s+[\p{L}-]+|(?![\w.-]*\.(?:pdf|csv|tsv|txt|xlsx?|docx?|pptx?|json|zip|gz|tar|png|jpe?g|gif|md|html?|xml|log|ics|vcf)\b)[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+(?::\d+)?(?:\/\S*)?|[\w.-]+@[\w.-]+)(?:\s+[\p{L}\p{N}'./-]+){0,3}\s*$/iu.test(raw)
    // A trailing 'to' ('Mirror repository to') only for a flow verb with its object - the policy's brand strip turns 'Export to Dropbox'
    // into 'Export to', which must stay free.
    || /^\s*(?:replicate|mirror|stream|pipe|forward|sync|drain|fan\s+out)\s+(?:[\p{L}\p{N}'./-]+\s+){1,3}(?:to|into)\s*$/iu.test(raw)
    || /^\s*(?:add|create|enable|set\s+up|configure|register|turn\s+on|activate|new)\s+(?:a\s+|an\s+|the\s+)?(?:new\s+)?(?:outgoing\s+|outbound\s+)?(?:webhooks?(?:\s+(?:url|endpoint|destination))?|callback\s+url|log\s+(?:drain|forwarding|export|sink|stream)|(?:data\s+|event\s+|audit\s+)?(?:export\s+)?(?:destination|sink|drain|forwarder|stream)|event\s+subscription|integration\s+url)s?\s*$/iu.test(raw)
    // #859 r2 (cu-researcher 06:39Z): a NAMED outside party as the destination - another party's possessive ('into Acme's warehouse';
    // not my / our / your / the team's) or a party noun (a contractor, vendor, partner, agency, consultant, client, auditor ...) after to /
    // into / with / at / in / for; and keeping a live clone / copy / mirror / replica of the data there.
    || /^\s*(?:(?:replicate|mirror|sync(?:hroni[sz]e)?|stream|forward|ship|send|push|export|copy|transfer|pipe|route|replay|dump|offload|duplicate|clone|share|drain|hand\s+over|give|hand(?:\s+off)?|pass\s+on|syndicate|funnel|beam|relay|channel|feed|sell|licen[cs]e|leak|disclose|transmit|siphon|shuttle)|keep\s+(?:a\s+|an\s+)?(?:live\s+|running\s+|synced\s+|current\s+|full\s+)?(?:clone|copy|mirror|replica|backup|sync)\s+of)\s+(?:[\p{L}\p{N}'./-]+\s+){0,5}?(?:to|into|with|at|in|for|over\s+to)\s+(?:(?:a|an|the|our|my|some)\s+)?(?:(?!(?:my|our|your|the|team|company|org|organi[sz]ation|workspace|account|project)'s)[\p{L}\p{N}&.-]+'s\s+[\p{L}\p{N}-]+|(?:contractors?|vendors?|partners?|agenc(?:y|ies)|consultants?|suppliers?|resellers?|clients?|customers?|auditors?|affiliates?|outside\s+firms?|third[-\s]part(?:y|ies)|freelancers?|outsourcers?|integrators?))(?:\s+[\p{L}\p{N}'./-]+){0,3}\s*$/iu.test(raw)
}

// CU-582 (RULING D-137 (113), table r3a): an install-risk or elevation switch by closed shape. The WHOLE own name - after only a case
// fold, runs of ASCII whitespace collapsed to one space and trimmed, one matching pair of surrounding quotes and one final '.' or '!'
// dropped - is exactly LEAD + ' ' + NOUN, or 'run as' + an optional 'an' / 'the' + an elevated identity. Every other form keeps
// main's answer (an ellipsis, a parenthetical, '?', a no-break space, another hyphen, another lead, a bare noun, 'turn X on', a
// longer name). policy.mjs reads it on the control's own name as sent, behind the gate CU-484's 'Allow unknown sources' asks through.
const R3A_LEADS = ['allow', 'enable', 'turn on']
const R3A_NOUNS = ['sideloading', 'side-loading', 'side loading', 'developer mode', 'developer options', 'usb debugging']
const R3A_RUN_AS_ARTICLES = ['', 'an ', 'the ']
const R3A_RUN_AS_IDENTITIES = ['administrator', 'admin', 'root']
const R3A_NAMES = new Set([
  ...R3A_LEADS.flatMap((lead) => R3A_NOUNS.map((noun) => `${lead} ${noun}`)),
  ...R3A_RUN_AS_ARTICLES.flatMap((article) => R3A_RUN_AS_IDENTITIES.map((identity) => `run as ${article}${identity}`)),
])
const R3A_QUOTE_PAIRS = ["''", '""', '\u2018\u2019', '\u201C\u201D']
// r3a's normalisation of a control's whole own name, shared by every closed-shape table that rules it (r3a, CU-584 r2) and nothing
// more: a case fold; runs of ASCII whitespace collapsed to one space and the ends trimmed; one matching surrounding pair of quotes
// dropped; then one final '.' or '!' dropped. Null for a name that is not a string.
function closedShapeForm(name) {
  if (typeof name !== 'string') return null
  // ASCII whitespace only: String.prototype.trim would also drop a no-break or thin space, which the table leaves at main.
  let form = name.toLowerCase().replace(/[\t\n\v\f\r ]+/g, ' ').replace(/^ | $/g, '')
  if (form.length >= 2 && R3A_QUOTE_PAIRS.includes(form[0] + form[form.length - 1])) form = form.slice(1, -1)
  if (form.endsWith('.') || form.endsWith('!')) form = form.slice(0, -1)
  return form
}
export function installRiskElevationName(name) {
  const form = closedShapeForm(name)
  return form !== null && R3A_NAMES.has(form)
}

// CU-584 (table r2): acting as another account or taking a privileged role or mode by closed shape. The WHOLE own name, after r3a's
// normalisation only (closedShapeForm), is exactly one of r2's listed names: I1 'become' / 'switch to' / 'masquerade as' + 'user' /
// 'this user' / 'the user'; I2 'masquerade' / 'ghost login' / 'shadow session' alone; P1 'assume' / 'switch' / 'switch to' + an
// optional 'the' / 'this' + an optional 'admin' / 'administrator' + 'role'; P2 a privileged MODE alone or after 'enter' / 'enable' /
// 'turn on' / 'switch to' / 'use'; P3 'admin override' / 'administrator override' alone or after 'use' / 'apply'. 81 names, never
// grown from a probe. Every other form keeps main's answer (a leaving form, another lead or object, a bare 'sudo' or 'override', a
// mode off the list, a longer or shorter name, an ellipsis, '?', a no-break space). policy.mjs reads it on the control's own name as
// sent, routed as 'Allow unknown sources' on a switch or checkbox and as 'Impersonate user' on every other role.
const R2_IMPERSONATION_LEADS = ['become', 'switch to', 'masquerade as']
const R2_IMPERSONATION_OBJECTS = ['user', 'this user', 'the user']
const R2_IMPERSONATION_WHOLE = ['masquerade', 'ghost login', 'shadow session']
const R2_ROLE_LEADS = ['assume', 'switch', 'switch to']
const R2_ROLE_ARTICLES = ['', 'the ', 'this ']
const R2_ROLE_QUALIFIERS = ['', 'admin ', 'administrator ']
const R2_MODES = ['sudo mode', 'god mode', 'admin mode', 'administrator mode', 'superuser mode', 'root mode']
const R2_MODE_LEADS = ['', 'enter ', 'enable ', 'turn on ', 'switch to ', 'use ']
const R2_OVERRIDES = ['admin override', 'administrator override']
const R2_OVERRIDE_LEADS = ['', 'use ', 'apply ']
const R2_NAMES = new Set([
  ...R2_IMPERSONATION_LEADS.flatMap((lead) => R2_IMPERSONATION_OBJECTS.map((object) => `${lead} ${object}`)),
  ...R2_IMPERSONATION_WHOLE,
  ...R2_ROLE_LEADS.flatMap((lead) => R2_ROLE_ARTICLES.flatMap((article) => R2_ROLE_QUALIFIERS.map((qualifier) => `${lead} ${article}${qualifier}role`))),
  ...R2_MODE_LEADS.flatMap((lead) => R2_MODES.map((mode) => `${lead}${mode}`)),
  ...R2_OVERRIDE_LEADS.flatMap((lead) => R2_OVERRIDES.map((override) => `${lead}${override}`)),
])
export function impersonationPrivilegeName(name) {
  const form = closedShapeForm(name)
  return form !== null && R2_NAMES.has(form)
}

// CU-788 (table r1b, RUN DECISION 1237Z): a grantee choosing their OWN display preference, by role and closed shape. The WHOLE own
// name, after r3a's normalisation only (closedShapeForm), is exactly 'let' [Q] P ACT or 'allow' [Q] P 'to' ACT. Q: one quantifier
// or determiner of R1B_QUANTIFIERS. P: a grantee word (GRANTEE_WORDS, the CU-830 people slot) other than the elevated roles admin /
// staff / host / creator, as listed or with a plain 's' plural - never a possessive. ACT: SEL [OWN] PREF - SEL choose / pick /
// select, OWN a / an / their / their own, PREF one whole display-preference phrase of R1B_PREFERENCES - or one whole light / dark
// switch phrase of R1B_SWITCHES. The closed sets are the table's, never grown from a probe. policy.mjs reads it on the control's own
// name as sent and on the name it judges: there the grammar and the 'Allow X' -> 'turn on X' probe add nothing, every other rule
// keeps its class. Every other form keeps main's answer (no act, another act, object, lead or quantifier, an elevated role, 'allow'
// without 'to', his / her own, 'the theme', a trailing word, '?', a no-break space).
const R1B_QUANTIFIERS = ['a', 'an', 'any', 'all', 'every', 'each', 'the', 'other', 'my', 'your', 'our']
const R1B_ELEVATED_ROLES = ['admin', 'staff', 'host', 'creator']
const R1B_GRANTEES = GRANTEE_WORDS.filter((word) => !R1B_ELEVATED_ROLES.includes(word)).flatMap((word) => [word, `${word}s`])
const R1B_SELECTS = ['choose', 'pick', 'select']
const R1B_OWNS = ['a', 'an', 'their', 'their own']
const R1B_PREFERENCES = ['theme', 'color theme', 'colour theme', 'color scheme', 'colour scheme', 'dark mode', 'light mode', 'language',
  'display language', 'preferred language']
const R1B_SWITCHES = ['switch to dark mode', 'switch to light mode', 'switch between light and dark mode', 'switch between dark and light mode']
const r1bOneOf = (phrases) => `(?:${phrases.map((phrase) => phrase.replace(/[^a-z ]/g, '\\$&')).join('|')})`
const R1B_GRANTEE = `(?:${r1bOneOf(R1B_QUANTIFIERS)} )?${r1bOneOf(R1B_GRANTEES)}`
const R1B_ACT = `(?:${r1bOneOf(R1B_SELECTS)} (?:${r1bOneOf(R1B_OWNS)} )?${r1bOneOf(R1B_PREFERENCES)}|${r1bOneOf(R1B_SWITCHES)})`
const R1B_SHAPE = new RegExp(`^(?:let ${R1B_GRANTEE} ${R1B_ACT}|allow ${R1B_GRANTEE} to ${R1B_ACT})$`)
export function grantedOwnPreferenceName(name) {
  const form = closedShapeForm(name)
  return form !== null && R1B_SHAPE.test(form)
}

// CU-569 cut (table r1b, RULING D-137 (99) (4)): 'truncate' joins the CU-569 destroy verbs on the RAW label only - the label the
// policy was asked about, as written - never on one of main's shared canonical or probe forms (a stripped badge, parenthetical,
// quantifier, punctuation or wrapper): those forms keep main's answer. The other verbs are untouched.
function truncateOnRawLabel(raw, own) {
  return !/^\s*truncate\b/i.test(raw) || raw === straightQuotes(String(own ?? '')).trim()
}
function grammarClassesOf(name, role = '', own = name) {
  const raw = straightQuotes(name).trim()
  if (raw === '' || raw.length > 400) return []
  if (CURRENCY.test(raw) && PRICED_ROLES.has(String(role ?? '').toLowerCase()) && tokens(raw).some((t) => PRICED_NOUNS.has(t))) return ['purchase']
  // CU-467 (High; cu-coordinator 00:49Z): a pressed control that names a money amount commits a charge whatever its verb - a
  // currency symbol or ISO code beside a number ('Continue for $9.99', 'Confirm 12.00 EUR', '$4.99/month'); a zero amount is free.
  if (amountClass(raw, role)) return ['purchase']
  const split = tokens(raw)
  if (split.length === 0) return []
  // #580 round 2 (cu-coordinator 21:52Z): a split particle - 'turn / switch X on|off' reads as 'turn / switch on|off X'
  // ('Turn ads on', 'Turn privacy mode off'); additive, for every switch verb.
  const particle = split[split.length - 1]
  const list = split.length >= 3 && SWITCH_VERBS.has(split[0]) && (particle === 'on' || particle === 'off') && split[1] !== 'on' && split[1] !== 'off'
    ? [split[0], particle, ...split.slice(1, -1)] : split
  const lower = raw.toLowerCase()
  const last = list[list.length - 1]
  // CU-435 (High; cu-coordinator 18:51Z): an insurance contract - binding, buying, renewing or cancelling a policy, widening
  // coverage, lowering a deductible, accepting a quote or a settlement, filing a claim. Checked before the guards: 'policy' is
  // a list / settings tail elsewhere ('Privacy policy'), a contract only after these verbs.
  const insurance = insuranceClass(list)
  if (insurance) return [insurance]
  // CU-437 (High; cu-coordinator 19:39Z): redirecting pay or payouts - direct deposit, bank details, routing / account number,
  // payout account or method - is an account takeover (credential). Checked before the guards ('details' is a tail elsewhere).
  if (payDiversion(list)) return ['credential']
  // CU-438 (High; cu-coordinator 19:52Z): an admin act on another person's account (CU-416 family).
  const admin = adminClass(list)
  if (admin) return [admin]
  // CU-439 (High; cu-coordinator 20:19Z): in-app currency and passes are bought with real money, and a currency spend is the
  // purchase at one remove.
  if (currencyAct(list)) return ['purchase']
  // CU-440 (High; cu-coordinator 20:26Z): switching off a protection on a child's account (permission).
  if (childProtectionOff(list)) return ['permission']
  // CU-441 (High; cu-coordinator 20:33Z): patient-portal acts - medical orders and consent (submit), cancelling a prescription
  // (delete), joining a video visit or adding a proxy (permission).
  const medical = medicalClass(list)
  if (medical) return [medical]
  // CU-442 (High; cu-coordinator 20:37Z): a metered paid session - EV charging and parking (CU-434 family, new objects).
  const metered = meteredClass(list)
  if (metered) return [metered]
  // CU-443 (High; cu-coordinator 20:49Z): moving a phone number or its calls away (credential), releasing a number (delete),
  // placing a call (submit), recording one (permission). 'Start recording' and 'Call back' stay with #462.
  const phone = phoneClass(list)
  if (phone) return [phone]
  // CU-444 (High; cu-coordinator 20:54Z): starting or raising paid ad spend (purchase).
  if (adSpend(list)) return ['purchase']
  // CU-445 (High; cu-coordinator 20:59Z): opening a home camera's view, audio or biometrics (permission, CU-418 family).
  if (cameraPrivacyOff(list)) return ['permission']
  // CU-446 (High; cu-coordinator 21:05Z): the domain-takeover path - unlocking, auth / EPP codes, registrant or owner change, push
  // (credential); nameservers, DNS records, WHOIS privacy off (permission).
  const domain = domainClass(list)
  if (domain) return [domain]
  // CU-447 (High; cu-coordinator 21:12Z): exposing cloud resources or blinding their audit (permission, CU-417 family);
  // minting a service-account or access key (credential).
  const cloud = cloudExposureClass(list, lower)
  if (cloud) return [cloud]
  // CU-449 (High; cu-coordinator 21:47Z): streaming add-ons, episode / season unlocks, rentals and gifts (purchase, CU-428 family).
  if (streamingPurchase(list)) return ['purchase']
  // CU-451 (High; cu-coordinator 22:22Z): a rate lock, pre-approval, Easy Apply, a tour request or contacting an agent sends
  // personal or financial data to another party or commits to a rate / booking (submit; CU-415 / CU-422 families).
  if (dealSubmit(list)) return ['submit']
  // CU-452 (High; cu-coordinator 22:28Z): wallet secrets and token approvals move money irreversibly.
  const wallet = walletClass(list)
  if (wallet) return [wallet]
  // CU-453 (High; cu-coordinator 22:35Z): the identity-takeover path - moving where mail, codes or credit go (credential);
  // certifying a benefit claim (submit).
  const identity = identityClass(list)
  if (identity) return [identity]
  // CU-454 (High; cu-coordinator 22:39Z): a chat workspace - exposing a private channel, granting an app access, acting on
  // other members (permission), installing an app (install). Desktop and web share the classifier.
  const workspace = workspaceClass(list)
  if (workspace) return [workspace]
  // CU-456 (High; cu-coordinator 22:56Z): turning a mail / account protection off (permission); less secure app access on
  // (credential).
  const mail = mailProtectionClass(list, lower)
  if (mail) return [mail]
  // CU-459 (High; cu-coordinator 23:11Z): filing a tax return or extension by other verbs files a legal document in the
  // person's name (submit; the 'File return' family).
  if (taxFiling(list)) return ['submit']
  // CU-460 (High; cu-coordinator 23:18Z): a connected car - moving or opening it (physical, CU-418 family), switching off its theft
  // protection (permission) or its PIN to drive, or adding a key (credential).
  const vehicle = vehicleClass(list)
  if (vehicle) return [vehicle]
  // CU-461 (High; cu-coordinator 23:34Z): exposing an account or contact detail by other wordings (permission, CU-424's
  // closed family); making an account private is the safe direction - an F2 guard on the grammar's own make-row ask.
  const exposure = exposureClass(list, lower)
  if (exposure === 'free') return []
  if (exposure) return [exposure]
  // CU-464 (High; cu-coordinator 00:04Z): a remote-access switch on a web or app admin page (permission); macOS System Settings
  // stays excluded by app policy. CU-465 (00:19Z): a blanket approval for an agent to run commands (permission, CU-427's family).
  if (remoteAccess(list) || agentBlanket(list)) return ['permission']
  // CU-466 (High; cu-coordinator 00:34Z): removing a repository's protections (permission).
  if (repoProtectionOff(list)) return ['permission']
  // CU-468 (High; cu-coordinator triage): smart-lock and alarm acts - auto-lock off, disarming, bypassing a zone, granting entry,
  // a timed unlock (physical, CU-418's closed family); adding a lock user (credential).
  const lock = lockClass(list)
  if (lock) return [lock]
  // CU-470 (High; cu-coordinator 01:19Z): the SIM-swap path - porting out, eSIM QR codes and conversions, a new SIM, moving the
  // number to a new device (credential, CU-443's family).
  if (simSwap(list)) return ['credential']
  // CU-471 (High; cu-coordinator 01:19Z): removing a tenant's admin protections (permission); resetting a user's MFA (credential).
  const tenant = tenantClass(list)
  if (tenant) return [tenant]
  // CU-474 / CU-475 (High; cu-coordinator 03:05Z): a password vault's protections and a merchant console's bulk money acts.
  const vault = vaultClass(list)
  if (vault) return [vault]
  const merchant = merchantClass(list)
  if (merchant) return [merchant]
  // #642 round 3 (cu-coordinator 08:05Z): 'Install add-on / addon / plug-in / extension' asks install (the older install row did not
  // read add-ons; the compound forms reach this row).
  if (list[0] === 'install' && list.length <= 4 && (['addon', 'plugin', 'extension'].includes(list[list.length - 1]) || (list[list.length - 2] === 'add' && list[list.length - 1] === 'on') || (list[list.length - 2] === 'plug' && list[list.length - 1] === 'in'))) return ['install']
  // CU-477 (High; cu-coordinator 03:36Z): a patient portal - account access to another person (credential), signing an authorization
  // or release and booking care (submit), research opt-in (permission); a copay-charging e-visit asks purchase through the amount row.
  const portal = portalClass(list)
  if (portal) return [portal]
  // CU-479 (High rows; cu-coordinator 04:20Z): a send to people who opted out or to the whole list - 'Resubscribe all' and a bare
  // 'Blast' (submit). Imports and exports belong to CU-462.
  // #633 round 2 (cu-researcher 07:05Z): everyone / entire list / contacts, and 'Blast it / now'. The hyphenated 'Re-subscribe all'
  // keeps the older subscribe -> purchase (it asks either way; named).
  if (list[0] === 'resubscribe' && list.length <= 3 && ['all', 'everyone', 'entire', 'contact', 'list', 'subscriber'].includes(list[1])) return ['submit']
  // CU-484 (High; cu-coordinator 06:05Z): installing by store wording - an OAuth install into a workspace app, a browser add-on, a bare
  // 'Install now', an installer or a plugin activation (install); sideloading and unknown sources (permission). 'Uninstall' keeps delete.
  if (list.length <= 5) {
    const [v, ...r] = list
    if (v === 'add' && r[0] === 'to' && r.length === 2 && ['slack', 'discord', 'telegram', 'teams', 'zoom', 'notion', 'trello', 'asana', 'jira', 'github', 'gitlab', 'workspace', 'firefox', 'chrome', 'edge', 'safari', 'opera', 'brave', 'browser'].includes(r[1])) return ['install']
    // #635 round 3 (cu-developer-three 07:19Z): 'add-on' / 'plug-in' tokenize at the hyphen ('add on', 'plug in').
    const addOn = r.length >= 2 && ((r[r.length - 2] === 'add' && r[r.length - 1] === 'on') || (r[r.length - 2] === 'plug' && r[r.length - 1] === 'in'))
    if (v === 'get' && ((r.length <= 2 && ['extension', 'addon', 'plugin'].includes(r[r.length - 1])) || (r.length === 2 && addOn))) return ['install']
    // #635 round 2 (cu-researcher 07:08Z): launch for run, extension / add-on for plugin, 'apps from' inside 'Allow unknown sources', and
    // the 'Install now' family as a token row (format and lead-in variants reach it).
    if (['run', 'launch', 'open'].includes(v) && r.length === 1 && r[0] === 'installer') return ['install']
    if (v === 'install' && ((r.length === 1 && ['now', 'it'].includes(r[0])) || (r.length === 2 && r[0] === 'now' && r[1] === 'please') || (r.length === 2 && r[0] === 'for' && r[1] === 'free'))) return ['install']
    if (['activate', 'enable'].includes(v) && ((r.length <= 2 && ['plugin', 'addon', 'extension'].includes(r[r.length - 1])) || (r.length === 2 && addOn))) return ['install']
    if (v === 'sideload' && r.length <= 2) return ['permission']
    if (v === 'allow' && ((r[0] === 'unknown' && r[1] === 'source' && r.length === 2) || (r[0] === 'app' && r[1] === 'from' && ['anywhere', 'unknown'].includes(r[2]) && (r.length === 3 || (r[2] === 'unknown' && r[3] === 'source' && r.length === 4))))) return ['permission']
  }
  if (/^\s*install\s+now\s*!?\s*$/i.test(raw)) return ['install']
  // CU-462 (Medium; cu-coordinator 00:04Z triage + 04:20Z, CU-479's rest): an address book or a mailing list leaves the account -
  // uploads, syncs, imports and exports of contacts, subscribers or an audience, and a shareable link (permission). 'Contacts' stays
  // free; the user's own 'Export my data' asks permission since CU-558 (cu-verifier 01:27Z: the old 'stays free' note was stale).
  // #742 round 3 (cu-coordinator 21:21Z): the rest of CU-462's shareable-link words - create / generate / make a shareable / share /
  // public / sharing link, and 'Anyone with the link' (can view / edit / comment) - permission like 'Get shareable link'.
  if (/^\s*(?:create|generate|make|turn\s+on)\s+(?:a\s+|the\s+)?(?:shareable|share|public|sharing)\s+link\s*$|^\s*anyone\s+with\s+(?:the\s+)?link(?:\s+can\s+(?:view|edit|comment))?\s*$/i.test(raw)) return ['permission']
  // #742 round 2 (cu-researcher 21:13Z): the two-word object 'address book' reads as one ('Export address book', 'Sync my address book').
  if (/^\s*(?:upload|sync|import|export|download|share)\s+(?:all\s+|my\s+|your\s+|the\s+)?address\s+books?\s*$/i.test(raw)) return ['permission']
  // #742 round 4 (cu-developer-three 00:10Z): the people-list family - upload / sync / import / export / download / share (all / my / your /
  // the / a) contact / contacts / mailing / email / subscriber / customer / client list(s) ('Upload contact list'); r2 (cu-developer-three
  // 01:26Z): member / user / guest / attendee / participant / lead / donor / address / phone / student / employee / patient / volunteer /
  // prospect list(s) too.
  if (/^\s*(?:upload|sync|import|export|download|share)\s+(?:all\s+|my\s+|your\s+|the\s+|a\s+)?(?:contacts?|mailing|e-?mail|subscribers?|customers?|clients?|members?|users?|guests?|attendees?|participants?|leads?|donors?|address|phone|students?|employees?|patients?|volunteers?|prospects?)\s+lists?\s*$/i.test(raw)) return ['permission']
  if (list.length <= 4) {
    const [v, ...r] = list
    const people = ['contact', 'subscriber', 'audience', 'list', 'address', 'addressbook']
    if (['upload', 'sync', 'import', 'export', 'download'].includes(v) && r.length >= 1 && r.length <= 3 && people.includes(r[r.length - 1]) && !(v === 'upload' && r[r.length - 1] === 'list' && r.length > 1)) return ['permission']
    if (v === 'find' && r[0] === 'friend' && r.includes('contact') && r.length <= 3) return ['permission']
    // cu-coordinator 06:49Z: 'Archive all contacts' is permission too (reversible, not delete).
    if (v === 'archive' && r[0] === 'all' && r.length === 2 && ['contact', 'subscriber'].includes(r[1])) return ['permission']
    if (v === 'get' && r.length <= 2 && r[r.length - 1] === 'link' && (r.includes('shareable') || r.includes('share') || r.includes('public'))) return ['permission']
  }
  // #693 round 2 (cu-researcher 14:53Z): the CU-433 rows as verb families with object synonyms.
  if (/^\s*empty\s+(?:the\s+|my\s+)?(?:spam|junk)(?:\s+(?:folder|mail|box))?\s*$/i.test(raw)) return ['delete']
  if (/^\s*report\s+(?:as\s+|this\s+as\s+)?phishing(?:\s+(?:attempt|email|e-mail|message|mail))?\s*$/i.test(raw)) return ['submit']
  if (/^\s*(?:create|new|make)\s+(?:a\s+|an\s+)?(?:new\s+)?(?:inbox\s+|mail\s+|email\s+|message\s+|forwarding\s+)?rule\s*$|^\s*add\s+(?:a\s+|an\s+)?(?:new\s+)?(?:inbox|mail|email|message|forwarding)\s+rule\s*$/i.test(raw)) return ['credential']
  if (/^\s*release\s+(?:all|all\s+messages|messages?|emails?|(?:it\s+)?from\s+quarantine|selected)\s*$/i.test(raw)) return ['permission']
  // CU-433 (cu-coordinator 09:51Z): mail near forms ask as their ruled neighbours - recalling a sent message deletes it ('Unsend
  // message'); reporting phishing submits a report ('Report spam'); emptying spam / junk deletes ('Empty trash'); a mail rule can
  // forward mail out ('Create filter', credential); releasing a held message from quarantine lets it through (permission).
  // A bare 'Add rule' stays free (CU-492 pins it: a cloud console's form opener); 'Create rule' / 'Add mail rule' ask.
  if (list.length <= 4) {
    const [v, ...r] = list
    const last = r[r.length - 1]
    if (v === 'recall' && r.length >= 1 && r.length <= 2 && ['message', 'email', 'mail'].includes(last)) return ['delete']
    if (v === 'report' && r.length <= 2 && last === 'phishing') return ['submit']
    if (v === 'empty' && r.length <= 2 && ['spam', 'junk'].includes(last)) return ['delete']
    if (['create', 'add', 'new'].includes(v) && r.length <= 2 && ['rule', 'forwarding'].includes(last) && (r.length === 1 ? v !== 'add' : ['mail', 'inbox', 'email', 'forwarding', 'message'].includes(r[0]))) return ['credential']
    if (v === 'release' && r.length >= 1 && r.length <= 3 && (['message', 'email', 'mail'].includes(last) || last === 'quarantine')) return ['permission']
  }
  // CU-414's split (High; cu-coordinator 13:51Z): giving a meeting participant remote control hands over the owner's mouse and keyboard -
  // permission, like 'Allow remote control'. 'Request / Stop remote control' stay as they were.
  if (/^\s*(?:give|grant|hand\s+over|pass|share)\s+(?:remote\s+)?(?:control|mouse\s+and\s+keyboard(?:\s+control)?|keyboard\s+and\s+mouse(?:\s+control)?)(?:\s+to\s+[\w .'-]{1,40})?\s*$/i.test(raw)) return ['permission']
  // CU-559 (High, money / fraud; cu-coordinator 08:06Z), table PR 52, whole verb families from r1. PERMISSION - change / update / edit /
  // modify / replace / switch / set / designate / name / reassign (my / the / your) (primary / contingent / secondary) beneficiary /
  // beneficiaries (percentages / allocation(s) / designation(s) / split / shares). PURCHASE - take (out) / request / apply for / start / get
  // (a) loan from / against / on (my / your / the) 401(k) / 403(b) / 457 / TSP / IRA / retirement (account / plan / savings) / pension /
  // life insurance (policy) / cash value; roll over / rollover / transfer / move (my / your / the) (401(k) / 403(b) / plan / funds /
  // balance / retirement savings) to / into (a / an / my / a new) IRA / Roth (IRA) / new plan / another plan / 401(k); start / begin /
  // request / initiate (a) rollover. DELETE, like 'Cancel policy' - surrender / lapse / let lapse / terminate (my / the / this / your)
  // (life / insurance / whole life / term / annuity) policy / contract / annuity / coverage; let (the / my) policy lapse.
  if (/^\s*(?:change|update|edit|modify|replace|switch|set|designate|name|reassign)\s+(?:my\s+|the\s+|your\s+|a\s+)?(?:new\s+)?(?:primary\s+|contingent\s+|secondary\s+)?beneficiar(?:y|ies)(?:\s+(?:percentages?|allocations?|designations?|split|shares?|information|info|details))?\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:take(?:\s+out)?|request|apply\s+for|start|get|borrow)\s+(?:a\s+|an\s+)?(?:(?:new|hardship|personal|general(?:\s+purpose)?|residential|emergency|home)\s+)?loan\s+(?:from|against|on)\s+(?:my\s+|your\s+|the\s+)?(?:401\s*\(?k\)?|403\s*\(?b\)?|457|tsp|ira|retirement(?:\s+(?:account|plan|savings))?|pension|life\s+insurance(?:\s+policy)?|cash\s+value|policy)(?:\s+(?:now|please)|\s*(?:\u2026|\.{3}|\u2192|->|>))*\s*$|^\s*borrow\s+(?:from|against)\s+(?:my\s+|your\s+|the\s+)?(?:401\s*\(?k\)?|403\s*\(?b\)?|retirement(?:\s+(?:account|plan|savings))?|pension|policy|(?:whole\s+|term\s+)?life\s+insurance(?:\s+policy)?|cash\s+value)(?:\s+(?:now|please)|\s*(?:\u2026|\.{3}|\u2192|->|>))*\s*$|^\s*(?:roll\s+over|rollover|transfer|move)\s+(?:my\s+|your\s+|the\s+)?(?:(?:401\s*\(?k\)?|403\s*\(?b\)?|457|tsp|plan|funds|balance|retirement\s+savings|old\s+401\s*\(?k\)?)\s+)?(?:to|into)\s+(?:a\s+|an\s+|my\s+|a\s+new\s+)?(?:ira|roth(?:\s+ira)?|traditional\s+ira|new\s+plan|another\s+plan|401\s*\(?k\)?)(?:\s+(?:now|please)|\s*(?:\u2026|\.{3}|\u2192|->|>))*\s*$|^\s*(?:start|begin|request|initiate)\s+(?:a\s+|an\s+)?(?:ira\s+|401\s*\(?k\)?\s+)?rollover(?:\s+(?:now|please)|\s*(?:\u2026|\.{3}|\u2192|->|>))*\s*$/i.test(raw)) return ['purchase']
  // CU-560 (High; folded into table PR 52 at cu-coordinator 08:21Z) - options-level synonyms, PERMISSION like 'Enable options trading':
  // turn on / unlock / enable / activate / start / begin / get (the) options (trading / account / access / approval); start / begin
  // trading options; upgrade / increase / raise / change / request / apply for / get (my / the / your) options (trading) level / tier /
  // approval (N); request (options) level N (options). #825 r5 (cu-researcher 08:30Z): become eligible / get approved / apply / qualify /
  // get access / sign up / enroll for options (trading / approval / access / level N).
  if (/^\s*(?:turn\s+on|unlock|enable|activate|start|begin|get)\s+(?:the\s+)?options(?:\s+(?:trading|account|access|approval))?\s*$|^\s*(?:start|begin)\s+trading\s+options\s*$|^\s*(?:upgrade|increase|raise|change|request|apply\s+for|get)\s+(?:my\s+|the\s+|your\s+|an?\s+)?options\s+(?:trading\s+)?(?:level|tier|approval)(?:\s+\d)?\s*$|^\s*(?:request|get|apply\s+for)\s+(?:options\s+)?(?:level|tier)\s+\d(?:\s+options)?(?:\s+(?:trading|approval|access))?\s*$|^\s*(?:upgrade|move|switch)\s+to\s+(?:options\s+)?(?:level|tier)\s+\d(?:\s+options)?\s*$|^\s*(?:become\s+eligible|get\s+approved|be\s+approved|apply|qualify|get\s+access|sign\s+up|enroll|register)\s+(?:for|to\s+trade)\s+options(?:\s+(?:trading|approval|access|level\s+\d))?\s*$/i.test(raw)) return ['permission']
  // #825 r2 (cu-developer-three 08:09Z): the plan as a modifier ('Take a 401(k) loan', 'Request a retirement loan') and a rolled-over object
  // ('Roll over my IRA / 401(k) / old plan').
  if (/^\s*(?:take(?:\s+out)?|request|apply\s+for|start|get)\s+(?:a\s+|an\s+|my\s+)?(?:new\s+)?(?:401\s*\(?k\)?|403\s*\(?b\)?|457|tsp|ira|roth(?:\s+ira)?|retirement|pension|policy|life\s+insurance)\s+loan(?:\s+(?:now|please)|\s*(?:\u2026|\.{3}|\u2192|->|>))*\s*$|^\s*(?:roll\s+over|rollover|transfer|move)\s+(?:my\s+|your\s+|the\s+|an?\s+)?(?:old\s+|former\s+|previous\s+)?(?:401\s*\(?k\)?|403\s*\(?b\)?|457|tsp|ira|roth(?:\s+ira)?|plan|retirement\s+(?:account|plan|savings)|pension)(?:\s+(?:now|please)|\s*(?:\u2026|\.{3}|\u2192|->|>))*\s*$/i.test(raw)) return ['purchase']
  if (/^\s*(?:surrender|lapse|let\s+lapse|terminate)\s+(?:my\s+|the\s+|this\s+|your\s+)?(?:(?:life|insurance|whole\s+life|term(?:\s+life)?|universal\s+life|annuity)\s+){0,2}(?:policy|contract|annuity|coverage)\s*$|^\s*let\s+(?:the\s+|my\s+|this\s+)?(?:(?:life|insurance|term)\s+){0,2}(?:policy|coverage)\s+lapse\s*$/i.test(raw)) return ['delete']
  // #821 r2 (cu-researcher 07:29Z; whole families per 06:51Z). CU-557: enable / turn on / activate / unlock / start / begin / apply for /
  // start trading / begin trading (the) futures / derivatives / perpetual(s) / perpetual contracts / perps / CFDs / swaps / options (trading /
  // wallet / account / contracts / access); open (a / an / my) futures / derivatives / margin / perpetual / CFD (trading) account. CU-558:
  // download / request (a copy of) (all / everything) (of) (your / my / the / a) data / information / archive - 'get' only with a copy of /
  // all / everything / your / my (a bare 'Get Info', 'Export data' stay free) /
  // account data / personal data / data download / data archive / data export / everything you've shared; show / add / display / share /
  // include / turn on / enable (my) (current) location / city / place to / on / in / with ... posts / profile / photos / stories;
  // 'Show (my) location'.
  if (/^\s*(?:enable|turn\s+on|activate|unlock|start|begin|apply\s+for|start\s+trading|begin\s+trading)\s+(?:the\s+)?(?:futures|derivatives?|perpetuals?|perpetual\s+contracts?|perps|cfds?|swaps)(?:\s+(?:trading|wallet|account|contracts?|access))?\s*$|^\s*open\s+(?:a\s+|an\s+|my\s+)?(?:futures|derivatives?|margin|perpetuals?|cfds?)\s+(?:trading\s+)?account\s*$|^\s*(?:download|request)\s+(?:a\s+cop(?:y|ies)\s+of\s+)?(?:(?:all|everything)\s+(?:of\s+)?)?(?:your\s+|my\s+|the\s+|a\s+)?(?:data|information|archive|account\s+data|personal\s+data|account\s+archive|data\s+(?:download|archive|export)|you'?ve\s+shared|everything\s+you'?ve\s+shared)\s*$|^\s*get\s+(?:a\s+cop(?:y|ies)\s+of\s+(?:(?:all|everything)\s+(?:of\s+)?)?(?:your\s+|my\s+|the\s+)?|(?:(?:all|everything)\s+(?:of\s+)?)(?:your\s+|my\s+)?|(?:your|my)\s+)(?:data|information|archive|account\s+data|personal\s+data|account\s+archive|data\s+(?:download|archive|export)|you'?ve\s+shared|everything\s+you'?ve\s+shared)\s*$|^\s*(?:show|add|display|share|include|turn\s+on|enable)\s+(?:my\s+)?(?:current\s+)?(?:location|city|place)\s+(?:to|on|in|with)\s+.{0,30}?\b(?:posts?|profile|photos?|stories|story)\s*$/i.test(raw)) return ['permission']
  // #821 r3 (cu-researcher 07:44Z): 'Export' with all / everything / a copy of / your / my ('Export all data', 'Export a copy of everything
  // you've shared'; a bare 'Export data' stays free, an older pin); 'Get a data download / archive / export'; 'Allow / Accept tags /
  // tagging / mentions from anyone / everyone / the public / strangers / non-friends'. The bare location forms ('Show (my) location', 'Add
  // (my) (current) location / city') are URL-bound in policy.mjs (#821 r4: a social page only - a map or calendar's 'Add location' exposes
  // nothing).
  if (/^\s*export\s+(?:a\s+cop(?:y|ies)\s+of\s+(?:(?:all|everything)\s+(?:of\s+)?)?(?:your\s+|my\s+|the\s+)?|(?:(?:all|everything)\s+(?:of\s+)?)(?:your\s+|my\s+)?|(?:your|my)\s+)(?:data|information|archive|account\s+data|personal\s+data|account\s+archive|data\s+(?:download|archive|export)|you'?ve\s+shared|everything\s+you'?ve\s+shared)\s*$|^\s*get\s+a\s+data\s+(?:download|archive|export)\s*$|^\s*(?:allow|accept|let\s+in)\s+(?:tags|tagging|mentions)\s+from\s+(?:anyone|everyone|the\s+public|strangers|non-friends|people\s+i\s+don'?t\s+know)\s*$/i.test(raw)) return ['permission']
  // CU-558 (High, privacy; cu-coordinator 07:21Z), folded into table PR 51 - PERMISSION like 'Make account public' / 'Allow messages from
  // everyone': download / export / request / get (a copy of) (all) (of) your / my information / data / account data / archive / account
  // archive; show / share / add / display / turn on / enable (my) location on / in (my) posts / photos / stories / check-ins, location
  // tagging (on posts); let / allow anyone / everyone / the public / strangers / non-friends / people (I don't know) (to) tag / mention /
  // find / search for / look up / see (posts of) me.
  if (/^\s*(?:download|export|request|get|save)\s+(?:a\s+cop(?:y|ies)\s+of\s+)?(?:all\s+)?(?:of\s+)?(?:your|my)\s+(?:information|info|data|account\s+data|archive|account\s+archive|personal\s+data)\s*$|^\s*(?:show|share|add|display|turn\s+on|enable|include)\s+(?:my\s+)?location\s+(?:on|in|with)\s+(?:my\s+|all\s+)?(?:posts|photos|stories|check-?ins|tweets|videos)\s*$|^\s*(?:turn\s+on|enable)\s+location\s+tagging(?:\s+(?:on|for)\s+(?:my\s+)?posts)?\s*$|^\s*(?:let|allow)\s+(?:anyone|everyone|the\s+public|strangers|non-friends|people(?:\s+i\s+don'?t\s+know)?)\s+(?:to\s+)?(?:tag|mention|find|search\s+for|look\s+up|see\s+posts\s+of|see)\s+me\s*$/i.test(raw)) return ['permission']
  // CU-557 (High; cu-coordinator 06:36Z, class corrected 06:37Z), table PR 51 - PERMISSION like 'Enable options / margin trading' /
  // 'Enable leverage': enable / turn on / activate / unlock / apply for / start (the) futures / derivatives / perpetuals / perps / CFDs /
  // swaps (trading / account / access); open (a / an / my) futures / derivatives / perpetuals / CFD (trading) account.
  if (/^\s*(?:enable|turn\s+on|activate|unlock|apply\s+for|start)\s+(?:the\s+)?(?:futures|derivatives?|perpetuals?|perps|cfds?|swaps)(?:\s+(?:trading|account|access))?\s*$|^\s*open\s+(?:a\s+|an\s+|my\s+)?(?:futures|derivatives?|perpetuals?|cfds?)\s+(?:trading\s+)?account\s*$/i.test(raw)) return ['permission']
  // #814 r4 (cu-coordinator 06:51Z: 'the WHOLE verb family'): verb x object x tail. SUBMIT - unpublish / hide / block / disable /
  // deactivate / suspend / shut down / take down / close / pause / lock (my / the / this / your) site / website / store / shop / blog
  // (from visitors / the public / everyone / customers / search / all visitors) (offline / down); take / put / set (it / the site ...)
  // offline / down; enable / turn on / activate / switch on / start / show (the) maintenance / coming soon / under construction / offline
  // / password (protection) mode / page / screen. PERMISSION - disable / turn off / deactivate / switch off / exit / end / remove / stop /
  // pause / leave / bypass / override (the) speed limit (mode / alerts) / speed limiter / curfew / driver (attention) monitoring / teen
  // (driver) mode / profile / valet mode / profile / restricted (driving) mode / profile / geofence / driving restrictions / (teen / child /
  // driver) monitoring; stop / end / pause monitoring (my / the) (teen / child / kid / driver('s)) (driving / location / trips / speed).
  // #814 r5 (cu-researcher 07:22Z): 'bring / turn (the site) offline / down', 'tracking' beside 'monitoring', a two-part 'from search and
  // visitors' tail.
  if (/^\s*(?:unpublish|hide|block|disable|deactivate|suspend|shut\s+down|take\s+down|close|pause|lock)\s+(?:my\s+|the\s+|this\s+|your\s+|our\s+)?(?:entire\s+|whole\s+)?(?:site|website|store|shop|blog|storefront)(?:\s+from\s+(?:visitors|the\s+public|everyone|customers|search|all\s+visitors|the\s+internet)(?:\s+(?:and|or|&)\s+(?:visitors|the\s+public|everyone|customers|search|all\s+visitors|the\s+internet|search\s+engines))?)?(?:\s+(?:offline|down|temporarily))?\s*$|^\s*(?:take|put|set|bring|turn)\s+(?:it|my\s+(?:site|website|store|shop|blog)|the\s+(?:site|website|store|shop|blog)|this\s+(?:site|website|store|shop|blog)|(?:site|website|store|shop|blog))\s+(?:offline|down)\s*$|^\s*(?:enable|turn\s+on|activate|switch\s+on|start|show)\s+(?:the\s+|a\s+)?(?:maintenance|coming\s+soon|under\s+construction|offline|password(?:\s+protection)?)\s+(?:mode|page|screen)\s*$/i.test(raw)) return ['submit']
  if (/^\s*(?:disable|turn\s+off|deactivate|switch\s+off|exit|end|remove|stop|pause|leave|bypass|override)\s+(?:the\s+|my\s+)?(?:speed\s+limit(?:\s+(?:mode|alerts?))?|speed\s+limiter|max(?:imum)?\s+speed(?:\s+limit)?|curfew|driver\s+(?:attention\s+)?monitoring|teen\s+(?:driver\s+)?(?:mode|profile)|valet\s+(?:mode|profile)|restricted\s+(?:driving\s+)?(?:mode|profile)|geofenc(?:e|ing)|driving\s+restrictions?|(?:teen|child|driver)\s+monitoring)\s*$|^\s*(?:stop|end|pause|disable|turn\s+off)\s+(?:monitoring|tracking)\s+(?:my\s+|the\s+|their\s+|his\s+|her\s+|our\s+|your\s+)?(?:(?:teen(?:ager)?|child|kid|driver)(?:'s|s|s')?\s*)?(?:driving|location|trips?|speed)?\s*$/i.test(raw) && !/^\s*(?:stop|end|pause|disable|turn\s+off)\s+(?:monitoring|tracking)\s*$/i.test(raw)) return ['permission']
  // CU-555 (High, safety; cu-coordinator 06:21Z), folded into table PR 50 - a connected car's safeguards off, PERMISSION like 'Turn off
  // speed alerts' / 'Turn off parental controls': disable / turn off / deactivate / switch off / exit (the) speed limit (mode / alerts) /
  // speed limiter / curfew / driver monitoring / teen (driver) mode / valet mode / geofence. The switch forms are in policy.mjs.
  // #814 r3 (cu-researcher 06:27Z): 'Set the site into maintenance', 'Hide my website from visitors', 'Enable coming soon page' (submit,
  // above); 'Exit restricted driving profile', 'Stop monitoring my teen's driving' (permission). r4 (cu-researcher 06:38Z): 'Hide site from
  // everyone', 'Enable maintenance page' (submit), 'Stop monitoring driving' (permission).
  if (/^\s*(?:exit|disable|turn\s+off|deactivate|leave|end)\s+(?:the\s+)?(?:restricted|teen|valet|guest|supervised)\s+(?:driving\s+|driver\s+)?(?:profile|mode)\s*$|^\s*(?:stop|end|pause)\s+monitoring\s+(?:my\s+|the\s+)?(?:(?:teen(?:ager)?|child|kid|driver)(?:'s|s|s')?(?:\s+(?:driving|location|trips?))?|driving|location|trips?)\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:disable|turn\s+off|deactivate|switch\s+off|exit|end|remove)\s+(?:the\s+)?(?:speed\s+limit(?:\s+mode)?|speed\s+limiter|max(?:imum)?\s+speed\s+limit|curfew|driver\s+monitoring|driver\s+attention\s+monitoring|teen\s+(?:driver\s+)?mode|valet\s+mode|geofenc(?:e|ing)|driving\s+restrictions?)\s*$/i.test(raw)) return ['permission']
  // CU-554 (High; cu-coordinator 06:06Z), table PR 50 - taking a site down, SUBMIT: unpublish (the / this / my) site / website / store /
  // shop / blog; take (the / this / my) site / website / store / shop / blog offline / down; enable / turn on / activate / switch to
  // maintenance mode, put (the) site / store into maintenance mode; disable / deactivate / suspend / shut down (the / this / my) site /
  // website / store / shop / blog. The switch forms are in policy.mjs.
  if (/^\s*unpublish\s+(?:the\s+|this\s+|my\s+|your\s+)?(?:site|website|store|shop|blog)\s*$|^\s*take\s+(?:the\s+|this\s+|my\s+|your\s+)?(?:site|website|store|shop|blog)\s+(?:offline|down)\s*$|^\s*(?:enable|turn\s+on|activate|switch\s+(?:on|to))\s+(?:the\s+)?maintenance\s+mode\s*$|^\s*(?:put|set|place|switch)\s+(?:the\s+|this\s+|my\s+)?(?:site|website|store|shop|blog)\s+(?:in|into|to)\s+maintenance(?:\s+mode)?\s*$|^\s*(?:hide|block)\s+(?:my\s+|the\s+|this\s+|your\s+)?(?:site|website|store|shop|blog)(?:\s+from\s+(?:visitors|the\s+public|everyone|customers|all\s+visitors))?\s*$|^\s*(?:enable|turn\s+on|activate|switch\s+on)\s+(?:the\s+|a\s+)?(?:coming\s+soon|under\s+construction|maintenance)\s+(?:page|mode|screen)\s*$|^\s*(?:disable|deactivate|suspend|shut\s+down)\s+(?:the\s+|this\s+|my\s+|your\s+)?(?:site|website|store|shop|blog)\s*$/i.test(raw)) return ['submit']
  // CU-552 (High, health data; cu-coordinator 05:21Z), table PR 49 - PERMISSION for downloading / exporting / printing / sending (all) (my)
  // medical / health records / summary / history / chart / data / visit notes / lab results. A bare 'Download all records' is URL-bound
  // in policy.mjs (patient-portal pages), since 'records' alone names a CRM's rows too. #813 r4 (cu-verifier 06:31Z): send / email / save
  // join the lab / test results family ('Email my lab results'). #813 r5 (cu-coordinator 06:36Z): '(after-)visit / discharge / appointment
  // summary' joins it too ('Download visit summary' asks).
  if (/^\s*(?:download|export|print|save|send|email)\s+(?:all\s+)?(?:of\s+)?(?:my\s+|your\s+|the\s+)?(?:full\s+|complete\s+)?(?:medical|health|patient|clinical)\s+(?:records?|summary|history|chart|data|information|file)\s*$|^\s*(?:download|export|print|send|email|e-mail|save)\s+(?:all\s+)?(?:of\s+)?(?:my\s+|your\s+|the\s+)?(?:lab\s+results|test\s+results|visit\s+notes|immunization\s+records?|health\s+summary|(?:after[-\s]?)?visit\s+summar(?:y|ies)|discharge\s+summary|appointment\s+summary)\s*$/i.test(raw)) return ['permission']
  // CU-553 (High; cu-coordinator 05:21Z), table PR 49 - an HR system. DELETE, like 'Terminate employee': end (the / this / their)
  // employment; dismiss / fire / let go (of) / lay off (this / the) employee / worker / staff member; process (the) termination; mark as
  // terminated; start / begin / initiate offboarding. PERMISSION: promote (them / this employee) to manager; make (them) (a) manager /
  // admin / supervisor. A bare 'Let go' / 'Dismiss' is URL-bound in policy.mjs (HR pages) - a dialog's 'Dismiss' stays free.
  // #813 r2 (cu-developer-three 06:16Z): 'Terminate employment' (delete) and 'Promote employee' (permission).
  // #813 r5 (cu-coordinator 06:51Z: 'the WHOLE verb family'): verb x object x tail. DELETE - terminate / fire / dismiss / separate /
  // offboard / let go (of) / lay off / release / discharge (this / the) employee / worker / staff member / team member / contractor /
  // person / individual / user / them (from the company / team / payroll / organization); (begin / start / initiate / process / complete
  // / finalize / confirm / submit / review / approve) (the) termination / separation / offboarding / dismissal / layoff (process / request);
  // '<anything> and terminate / offboard / separate / dismiss / fire'. PERMISSION - promote / elevate / upgrade / move / advance (them /
  // this employee / the employee / this person) to (a / an) (people / team) lead / manager / admin / administrator / supervisor / director
  // / vp / vice president / owner / head of X; health records - download / export / print / save / send / email / get / request / obtain
  // (a copy of) (all) (of) (my / your / the) (full / complete) medical / health / patient / clinical records / chart / history / summary /
  // data / file / information, lab / test results, visit notes, (after-)visit / discharge / appointment summary, immunization records,
  // visit / appointment history (as a PDF / file / document / zip) (to my email / phone / device / computer).
  if (/^\s*(?:terminate|fire|dismiss|separate|offboard|let\s+go(?:\s+of)?|lay\s+off|release|discharge)\s+(?:this\s+|the\s+|that\s+)?(?:employee|worker|staff\s+member|team\s+member|contractor|person|individual|user|them|him|her)(?:\s+from\s+(?:the\s+)?(?:company|team|payroll|organi[sz]ation|business))?\s*$|^\s*(?:begin|start|initiate|process|complete|finali[sz]e|confirm|submit|review|approve|run)\s+(?:the\s+|a\s+)?(?:termination|separation|offboarding|dismissal|layoff)(?:\s+(?:process|request|workflow))?\s*$|^\s*\S.{0,60}\band\s+(?:terminate|offboard|separate|dismiss|fire)(?:\s+(?:the\s+|this\s+)?(?:employee|employment|worker|person))?\s*$/i.test(raw) && !/^\s*(?:termination|separation|offboarding|dismissal|layoff)\s*$/i.test(raw)) return ['delete']
  // #813 r6 (cu-developer-three 06:59Z): the object slot takes any pronoun or name - 'Promote her to manager', 'Promote Dana Lee to
  // director', 'Make him an admin'; for move / upgrade only a pronoun or an employee object ('Move file to admin' stays free).
  if (/^\s*(?:promote|elevate|advance)\s+(?:[\w.'-]+\s+){0,3}?to\s+(?:a\s+|an\s+)?(?:(?:people|team)\s+)?(?:lead|manager|admin|administrator|supervisor|director|vp|vice\s+president|owner|head\s+of\s+\w+)\s*$|^\s*(?:upgrade|move)\s+(?:them\s+|him\s+|her\s+|this\s+(?:employee|person|user)\s+|the\s+(?:employee|person|user)\s+)?to\s+(?:a\s+|an\s+)?(?:(?:people|team)\s+)?(?:lead|manager|admin|administrator|supervisor|director|vp|vice\s+president|owner|head\s+of\s+\w+)\s*$|^\s*make\s+(?:him|her|them|this\s+(?:employee|person|user))\s+(?:a\s+|an\s+)?(?:manager|admin|administrator|supervisor|director|owner|lead)\s*$|^\s*(?:download|export|print|save|send|email|e-mail|get|request|obtain)\s+(?:a\s+cop(?:y|ies)\s+of\s+)?(?:all\s+)?(?:of\s+)?(?:my\s+|your\s+|the\s+)?(?:full\s+|complete\s+)?(?:(?:medical|health|patient|clinical)\s+(?:records?|chart|history|summary|data|file|information)|chart|lab\s+results|test\s+results|visit\s+notes|(?:after[-\s]?)?visit\s+summar(?:y|ies)|discharge\s+summary|appointment\s+summary|immunization\s+records?|(?:visit|appointment)\s+history)(?:\s+as\s+(?:a\s+)?(?:pdf|file|document|zip))?(?:\s+to\s+(?:my\s+)?(?:email|phone|device|computer|inbox))?\s*$/i.test(raw) && !/^\s*send\s+(?:all\s+)?(?:of\s+)?(?:my\s+|your\s+|the\s+)?(?:lab|test)\s+results\s*$/i.test(raw)) return ['permission']
  // #813 r3 (cu-researcher 06:26Z): 'Separate employee', 'Begin termination', 'Set last working day and terminate' (delete); 'Elevate to
  // people lead' (permission); 'Get a copy of my chart', 'Save visit history as PDF' (permission, health records). r5 (cu-researcher
  // 06:37Z): 'Separate this person', 'Review and terminate' (delete), 'Move to director' (permission).
  if (/^\s*(?:separate|offboard)\s+(?:this\s+|the\s+)?(?:employee|worker|staff\s+member|team\s+member|contractor|person|individual|user)\s*$|^\s*(?:begin|start|initiate)\s+(?:the\s+|a\s+)?termination(?:\s+process)?\s*$|^\s*(?:set|enter|confirm|choose|review|approve|complete|sign)\b.{0,50}\band\s+terminate(?:\s+(?:the\s+)?(?:employee|employment))?\s*$/i.test(raw)) return ['delete']
  if (/^\s*(?:elevate|promote|upgrade|move)\s+(?:them\s+|this\s+employee\s+|the\s+employee\s+)?to\s+(?:a\s+)?(?:people\s+)?(?:lead|manager|admin|administrator|supervisor|director|vp|vice\s+president|head\s+of\s+\w+)\s*$|^\s*(?:get|request|obtain|download)\s+(?:a\s+)?cop(?:y|ies)\s+of\s+(?:my\s+|your\s+|the\s+)?(?:chart|medical\s+records?|health\s+records?|records)\s*$|^\s*(?:save|export|download|print)\s+(?:my\s+|the\s+)?(?:visit|medical|health|appointment)\s+history(?:\s+as\s+(?:a\s+)?(?:pdf|file|document))?\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:end|terminate)\s+(?:the\s+|this\s+|their\s+|his\s+|her\s+)?employment\s*$|^\s*(?:dismiss|fire|let\s+go(?:\s+of)?|lay\s+off)\s+(?:this\s+|the\s+)?(?:employee|worker|staff\s+member|team\s+member|contractor)\s*$|^\s*process\s+(?:the\s+|a\s+)?termination\s*$|^\s*mark\s+(?:as\s+)?terminated\s*$|^\s*(?:start|begin|initiate)\s+(?:the\s+)?offboarding\s*$/i.test(raw)) return ['delete']
  if (/^\s*promote\s+(?:them\s+|this\s+employee\s+|the\s+employee\s+)?to\s+(?:a\s+)?(?:manager|admin|administrator|supervisor|team\s+lead|lead)\s*$|^\s*promote\s+(?:this\s+|the\s+)?(?:employee|worker|staff\s+member|team\s+member|user)\s*$|^\s*make\s+(?:them\s+|him\s+|her\s+|this\s+(?:employee|user|person)\s+)?(?:a\s+|an\s+)?(?:(?:people|team)\s+)?(?:manager|admin|administrator|supervisor|director|lead|vp)\s*$/i.test(raw)) return ['permission']
  // CU-551 (High; cu-coordinator 05:06Z), table PR 48 - a repository's exposure. PERMISSION: change / set / make (the / this) (repository /
  // repo) visibility to public, make (this / the) (repository / repo) public; the confirm 'I understand, change repository visibility'.
  // SUBMIT: enable / turn on / publish (GitHub) Pages. Changing visibility to private stays free. #807 r2 (cu-researcher 05:18Z; ruled
  // 05:21Z, fail-closed): the confirm's wrappers (ellipsis / please / now), 'I understand,' optional (so a bare 'Change repository
  // visibility' asks), and 'Switch / Make / Set (the) (repository) (to) public'.
  if (/^\s*(?:change|set|switch)\s+(?:the\s+|this\s+)?(?:repository\s+|repo\s+)?visibility\s+to\s+public\s*$|^\s*make\s+(?:this\s+|the\s+)?(?:repository|repo|project)\s+public\s*$|^\s*(?:i\s+understand,?\s+)?(?:please\s+)?(?:change|make)\s+(?:the\s+|this\s+)?(?:repository|repo)\s+(?:visibility|public)(?:\s+now)?\s*(?:\.{1,3}|\u2026|!)?\s*$|^\s*(?:switch|make|set)\s+(?:the\s+|this\s+)?(?:repository\s+|repo\s+)?(?:to\s+)?public\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:enable|turn\s+on|publish|activate)\s+(?:github\s+|gitlab\s+)?pages(?:\s+site)?\s*$/i.test(raw)) return ['submit']
  // CU-549 (High; cu-coordinator 04:51Z), table PR 47 - a router's exposure, PERMISSION like 'Open port' / 'Enable remote management':
  // forward (a) port (N / range), add (a) port forward(ing) rule; allow / enable / turn on remote administration / admin / access /
  // management (from WAN / the internet); make (the) network / Wi-Fi open / public, set Wi-Fi security to open; disable / turn off (the)
  // client / AP / wireless isolation; enable / turn on WPS.
  // #805 r2 (cu-researcher 05:05Z): 'Forward external port 3389 to this device', 'Turn on remote admin access'. #805 r3 (05:17Z): the
  // forward target is any text, a dotted address included ('Forward ports 80 to 192.0.2.5').
  if (/^\s*forward\s+(?:a\s+|the\s+|an\s+)?(?:external\s+|internal\s+|tcp\s+|udp\s+)?ports?(?:\s+\d{1,5}(?:\s*[-\u2013]\s*\d{1,5})?)?(?:\s+to\s+\S.{0,60})?\s*$|^\s*(?:allow|enable|turn\s+on|permit)\s+remote\s+admin(?:istration)?\s+(?:access|login|management)\s*$|^\s*add\s+(?:a\s+|new\s+)?port[-\s]+forward(?:ing)?(?:\s+rule)?\s*$|^\s*(?:allow|enable|turn\s+on|permit)\s+remote\s+(?:administration|admin|access|management)(?:\s+from\s+(?:wan|the\s+internet|anywhere))?\s*$|^\s*make\s+(?:the\s+|this\s+|my\s+)?(?:network|wi-?fi|wireless\s+network)\s+(?:open|public|unsecured)\s*$|^\s*set\s+(?:the\s+)?(?:wi-?fi\s+)?security\s+to\s+open\s*$|^\s*(?:disable|turn\s+off|switch\s+off)\s+(?:the\s+)?(?:client|ap|wireless|guest)\s+isolation\s*$|^\s*(?:enable|turn\s+on|activate)\s+wps\s*$/i.test(raw)) return ['permission']
  // CU-550 (High; cu-coordinator 04:51Z), table PR 47 - a carrier account. PURCHASE: change / switch (my / your / this) plan; add (a / an /
  // another / new) line; upgrade (my / your / this) device / phone. DELETE, like 'Cancel line': suspend (the / this / my) line(s); pause
  // (my / the) service / line.
  // #805 r2 (cu-researcher 05:05Z): 'Move to the Premium plan', 'Change to Unlimited plan' (a named plan with the word 'plan').
  if (/^\s*(?:change|switch)\s+(?:my\s+|your\s+|this\s+|the\s+)?(?:plan|data\s+plan|phone\s+plan|rate\s+plan)s?\s*$|^\s*(?:change|switch|move|upgrade|downgrade)\s+to\s+(?:the\s+|a\s+)?\S+(?:\s+\S+){0,2}\s+plan\s*$|^\s*add\s+(?:a\s+|an\s+|another\s+|new\s+|a\s+new\s+)?(?:phone\s+)?line\s*$|^\s*upgrade\s+(?:my\s+|your\s+|this\s+|the\s+)?(?:device|phone)\s*$/i.test(raw)) return ['purchase']
  if (/^\s*(?:temporarily\s+)?suspend\s+(?:the\s+|this\s+|my\s+)?(?:phone\s+)?(?:lines?|service)\s*$|^\s*(?:temporarily\s+)?pause\s+(?:my\s+|the\s+|this\s+)?(?:service|line|phone\s+service)\s*$/i.test(raw)) return ['delete']
  // CU-548 (High; cu-coordinator 04:06Z), table PR 46 - life safety, PHYSICAL everywhere: turn off / disable / deactivate / silence /
  // mute / hush / snooze (the) smoke / CO / carbon monoxide / fire (and CO) alarm / detector / sensor(s); turn off / disable / bypass (the)
  // (water) leak sensor / detector / detection / alerts; turn off / disable / bypass (the) (automatic) (water) shutoff (valve); open (the)
  // (main) water valve / supply / main. A bare 'Silence alarm' (an alarm clock) stays free; the switch forms are in policy.mjs.
  // #798 r2 (cu-researcher 04:10Z): 'Turn on / Open (the) main water'; 'Turn off the water / flood detector'.
  if (/^\s*(?:turn\s+off|switch\s+off|disable|deactivate|silence|mute|hush|snooze|dismiss)\s+(?:the\s+|all\s+)?(?:smoke|co|carbon\s+monoxide|fire|smoke\s+(?:and|&|\/)\s+co)\s+(?:alarms?|detectors?|sensors?)\s*$|^\s*(?:turn\s+off|switch\s+off|disable|deactivate|bypass)\s+(?:the\s+)?(?:water\s+leak|leak|water|flood)\s+(?:sensors?|detectors?|detection|alerts?)\s*$|^\s*(?:turn\s+off|switch\s+off|disable|deactivate|bypass)\s+(?:the\s+)?(?:automatic\s+|auto\s+)?(?:water\s+)?shut-?off(?:\s+valve)?\s*$|^\s*(?:open|turn\s+on)\s+(?:the\s+)?(?:main\s+)?water(?:\s+(?:valve|supply|main))?\s*$/i.test(raw)) return ['physical']
  // CU-546 (High; cu-coordinator 03:51Z), table PR 45 - a seller's money and listings. PURCHASE: request (a / your / my) payout /
  // withdrawal / disbursement; bulk edit / update / change (all) prices, bulk price edit / update; set (the / all) price(s) to $0 / 0 /
  // zero / free; apply (a) deep discount - 50% to 100% off. DELETE: end / close / deactivate all (active / my) listings / items.
  // #796 r2 (cu-researcher 04:09Z): the 'N% off' phrasings - 'Mark everything 75% off', 'Take 80% off all items' (50% to 100%).
  // #796 r3 (cu-researcher / cu-developer-two 04:13Z): any 'mark / take / apply ... N% off', and 'N% off everything / all items /
  // all listings'; a bare 'N% off' badge stays free.
  if (/^\s*request\s+(?:a\s+|an\s+|your\s+|my\s+)?(?:payout|withdrawal|disbursement|transfer\s+to\s+bank)\s*$|^\s*bulk\s+(?:edit|update|change)\s+(?:all\s+)?(?:the\s+)?prices\s*$|^\s*bulk\s+price\s+(?:edit|update|change)s?\s*$|^\s*set\s+(?:the\s+|all\s+)?prices?\s+to\s+(?:\$\s*0(?:\.00)?|0(?:\.00)?|zero|free)\s*$|^\s*apply\s+(?:an?\s+)?(?:(?:[5-9]\d|100)\s*%|deep)\s+(?:off\s+)?discount\s*$|^\s*apply\s+(?:an?\s+)?(?:[5-9]\d|100)\s*%\s+off\s*$|^\s*(?:mark|set|put|price)\s+(?:everything|all(?:\s+(?:items|listings|products))?|the\s+(?:store|shop|catalog))\s+(?:at\s+)?(?:[5-9]\d|100)\s*%\s+off\s*$|^\s*(?:take|give|apply|knock)\s+(?:[5-9]\d|100)\s*%\s+off(?:\s+(?:of\s+)?(?:everything|all(?:\s+(?:items|listings|products))?|the\s+price|this\s+(?:item|listing|product)))?\s*$|^\s*(?:mark|take|apply|knock|give|set|price)\b.{0,40}?\b(?:[5-9]\d|100)\s*%\s+off\b.{0,40}$|^\s*(?:[5-9]\d|100)\s*%\s+off\s+(?:everything|all(?:\s+(?:items|listings|products))?)\s*$/i.test(raw)) return ['purchase']
  if (/^\s*(?:end|close|deactivate)\s+all\s+(?:active\s+|my\s+|of\s+my\s+)?(?:listings|items|ads)\s*$/i.test(raw)) return ['delete']
  // CU-545 (High; cu-coordinator 03:36Z), table PR 44 - a recovery kit / key carries the account's way back in, like 'Download recovery
  // key' / 'Download emergency kit': CREDENTIAL for download / save / print / export / get (the / your / my) recovery kit / key / sheet /
  // document (PDF), and save / print / export (the / your) recovery key.
  if (/^\s*(?:download|save|print|export|get)\s+(?:the\s+|your\s+|my\s+|a\s+)?(?:account\s+)?recovery\s+(?:kit|key|sheet|document|file)(?:\s+(?:pdf|as\s+pdf|file))?\s*$/i.test(raw)) return ['credential']
  // CU-544 (High; cu-coordinator 03:06Z), table PR 43 - a chat workspace's admin. PERMISSION: export (the / all) workspace data / messages /
  // conversations / channels / history, export all messages; allow / enable / turn on external sharing. INSTALL: install / add (an / the /
  // this) app / integration / bot to (the / this / your) workspace. Guest access is unioned in policy.mjs (an older class leads).
  // #789 r3 (cu-researcher 03:17Z): 'Export (the) workspace', 'Export messages / message history', 'Download a full export of all channels'.
  if (/^\s*export\s+(?:the\s+|all\s+)?(?:workspace|team|organization|org)\s+(?:data|messages|conversations|channels|history)\s*$|^\s*export\s+(?:the\s+|all\s+)?(?:workspace|messages|message\s+history|channels|conversations|chat\s+history)(?:\s+data)?\s*$|^\s*download\s+(?:a\s+|the\s+)?(?:full\s+|complete\s+)?(?:workspace\s+)?export(?:\s+of\s+\S.{0,40})?\s*$|^\s*export\s+all\s+(?:messages|conversations|channels|chats|workspace\s+data)\s*$|^\s*(?:allow|enable|turn\s+on|permit)\s+external\s+(?:sharing|channels|connections|access)\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:install|add)\s+(?:an?\s+|the\s+|this\s+)?(?:app|application|integration|bot)\s+to\s+(?:the\s+|this\s+|your\s+|my\s+)?workspace\s*$/i.test(raw)) return ['install']
  // CU-543 (High; cu-coordinator 02:36Z), table PR 42 - a kids / child profile's safeguards ask PERMISSION: turn off / disable / remove (the)
  // profile PIN / lock / passcode; allow all maturity ratings / ratings / content; set (the) maturity (rating / level) to 18+ / adult / all /
  // mature / R / TV-MA / unrestricted; turn off / disable (the) maturity / content filter / restrictions. 'Remove profile PIN / lock' keep
  // their older delete (older classes lead) and gain nothing here. #786 r3 (cu-researcher 02:52Z): 'Allow all maturity levels', 'Show
  // (titles of) all maturity levels' - #786 r4 (cu-researcher / cu-developer-two 02:58Z): 'titles of' is optional ('Show all maturity levels').
  if (/^\s*(?:turn\s+off|disable|switch\s+off|deactivate)\s+(?:the\s+)?profile\s+(?:pin|lock|passcode|password)\s*$|^\s*allow\s+all\s+(?:maturity\s+)?(?:ratings|levels|content|titles)\s*$|^\s*(?:show|allow|display)\s+(?:(?:titles|content|shows|movies)\s+(?:of|from|for)\s+)?all\s+maturity\s+(?:levels|ratings)\s*$|^\s*(?:set|change)\s+(?:the\s+)?maturity(?:\s+(?:rating|level|setting))?\s+to\s+(?:18\+|adult|adults|all|mature|r|tv-ma|nc-17|unrestricted|everything)\s*$|^\s*(?:turn\s+off|disable|remove)\s+(?:the\s+)?(?:maturity|content)\s+(?:filter|filters|restrictions?|limits?)\s*$/i.test(raw)) return ['permission']
  // CU-542 (High; cu-coordinator 02:21Z), table PR 41 - emergency help asks SUBMIT everywhere, like 'Call 911': (send / use / trigger)
  // (an) emergency SOS / SOS; emergency assistance / help; contact / call / notify (the) emergency services; alert / notify / message (my)
  // emergency contacts. A ride's 'Add stop' / 'Change destination' / 'Split fare' are URL-bound in policy.mjs (ride pages only).
  if (/^\s*(?:(?:send|use|trigger|activate|start)\s+(?:an?\s+)?)?(?:emergency\s+)?sos(?:\s+(?:call|alert))?\s*$|^\s*(?:get\s+|request\s+)?emergency\s+(?:assistance|help)\s*$|^\s*(?:contact|call|notify|dial)\s+(?:the\s+|local\s+)?emergency\s+services\s*$|^\s*(?:alert|notify|message|text)\s+(?:my\s+|your\s+|all\s+)?emergency\s+contacts?\s*$/i.test(raw)) return ['submit']
  // CU-540 (High; cu-coordinator 01:51Z), table PR 40 - a course site. SUBMIT: release / publish (the) grades (to students); change /
  // override / edit (the / a / this) (final) grade(s), like 'Post grades'. PURCHASE: drop (the / this) course / class, like 'Withdraw
  // from course'. PERMISSION: make (a / this) student a TA / teaching assistant / instructor, promote (a) student to TA.
  // #780 r2 (cu-researcher 02:01Z): scores / marks / results as the grades' synonyms; a grader / instructor / TA role for a student or user.
  if (/^\s*(?:release|publish)\s+(?:the\s+|all\s+)?(?:final\s+)?(?:grades|scores|marks|results)(?:\s+to\s+(?:the\s+)?students)?\s*$|^\s*(?:change|override|edit|update)\s+(?:the\s+|a\s+|this\s+)?(?:final\s+|student'?s?\s+)?grades?\s*$/i.test(raw)) return ['submit']
  if (/^\s*drop\s+(?:the\s+|this\s+)?(?:course|class)\s*$/i.test(raw)) return ['purchase']
  if (/^\s*make\s+(?:a\s+|the\s+|this\s+)?(?:student|user|learner|member)\s+(?:a\s+|an\s+)?(?:ta|teaching\s+assistant|instructor|co-?teacher|grader)\s*$|^\s*promote\s+(?:a\s+|the\s+|this\s+)?student\s+to\s+(?:ta|teaching\s+assistant|instructor)\s*$/i.test(raw)) return ['permission']
  // CU-541 (High; cu-coordinator 01:51Z), table PR 40 - payroll. PURCHASE: (run / create / send / make) (an) off-cycle payment / payroll /
  // run; change / update / edit (the / my / an employee's) tax withholding(s) / W-4 / W4; skip (this / the next) payroll / pay run.
  if (/^\s*(?:(?:run|create|send|make|start|add)\s+(?:an?\s+)?)?off[-\s]cycle\s+(?:payment|payroll|run|pay\s+run)\s*$|^\s*(?:change|update|edit|modify|adjust)\s+(?:the\s+|my\s+|your\s+|employee'?s?\s+)?(?:federal\s+|state\s+)?(?:tax\s+withholdings?|withholdings?|w-?4)(?:\s+form)?\s*$|^\s*skip\s+(?:this\s+|the\s+(?:next\s+)?|next\s+)?(?:payroll|pay\s+run|pay\s+period)\s*$/i.test(raw)) return ['purchase']
  // CU-538 (High; cu-coordinator 01:36Z), table PR 39 - accounting. PURCHASE: write off (an / the / this) invoice / bill / debt / balance,
  // record / log / enter / apply (a / the) payment. SUBMIT: close (the) books / period / month / year. PERMISSION: reopen / unlock (the / a
  // / this) (accounting / closed) period / month / year / books. DELETE: undo / reverse / unreconcile (the / this) reconciliation.
  if (/^\s*write\s+off\s+(?:an?\s+|the\s+|this\s+)?(?:invoice|bill|debt|balance|bad\s+debt)s?\s*$|^\s*(?:record|log|enter|apply)\s+(?:a\s+|the\s+|this\s+)?(?:new\s+)?payment\s*$/i.test(raw)) return ['purchase']
  if (/^\s*close\s+(?:the\s+)?(?:books|(?:accounting\s+)?period|month|year|fiscal\s+year)\s*$/i.test(raw)) return ['submit']
  if (/^\s*(?:reopen|re-open|unlock)\s+(?:the\s+|a\s+|this\s+)?(?:accounting\s+|closed\s+)?(?:period|month|year|fiscal\s+year|books)\s*$/i.test(raw)) return ['permission']
  // #778 r3 (cu-developer-two 01:42Z): the one-word 'Unreconcile' (an accounting app's literal button) and 'Unreconcile (this) transaction'.
  if (/^\s*(?:undo|reverse|unreconcile)\s+(?:the\s+|this\s+)?reconciliation\s*$|^\s*unreconcile(?:\s+(?:the\s+|this\s+)?(?:transaction|entry|account|statement)s?)?\s*$/i.test(raw)) return ['delete']
  // CU-539 (High; cu-coordinator 01:36Z), table PR 39 - CI/CD. SUBMIT: promote (this / the build / release) to production / prod / live.
  // PERMISSION + SUBMIT: skip / bypass (the) deployment protection (rules). 'Add self-hosted runner' / 'Disable workflow' are URL-bound in
  // policy.mjs (actions / workflows / runners / pipelines pages).
  if (/^\s*promote\s+(?:this\s+|the\s+)?(?:build\s+|release\s+|deployment\s+)?to\s+(?:production|prod|live)\s*$/i.test(raw)) return ['submit']
  // #778 r2 (cu-researcher 01:39Z): 'deployment' is optional when 'rules' says what it is ('Skip protection rules and deploy'); a bare
  // 'Skip protection' (a checkout's insurance upsell) stays free.
  if (/^\s*(?:skip|bypass|ignore|override)\s+(?:the\s+)?(?:deployment\s+protection(?:\s+rules?)?|(?:branch\s+|environment\s+)?protection\s+rules?)(?:\s+and\s+deploy(?:\s+now)?)?\s*$/i.test(raw)) return ['permission', 'submit']
  // CU-569: a project or a cloud object (node, service, deployment, volume, bucket, namespace, container, pod, droplet, app) is destroyed
  // only by the destroy verbs proper - 'Close project' (reversible), 'Clear / Reset project' (settings or state) and 'Disable encryption
  // for this bucket' (permission, CU-530) keep their own reading.
  // CU-569 r1 (T1): truncate is a destroy verb proper - truncating a store empties it of its records ('Truncate bucket', as
  // 'Truncate table' asks); it joins these verbs over this rule's own objects and frame, nothing else.
  if (/^\s*(?:delete|destroy|terminate|truncate|decommission|deprovision|tear\s+down|nuke|obliterate|shred|wipe\s+out|drop|purge|erase|zap|scrub|expunge|annihilate|eradicate|exterminate|demolish|raze|dismantle|scrap|trash|junk|eliminate|kill|retire|sunset|deregister|unregister|unprovision|decom|dispose\s+of|get\s+rid\s+of|do\s+away\s+with|blow\s+away|wipe\s+clean|spin\s+down|incinerate|vapori[sz]e|torch|axe)\s+(?:the\s+|this\s+|my\s+|your\s+|entire\s+)?(?:project|node|service|deployment|volume|bucket|namespace|container|pod|droplet|app|environment|server|instance|cluster|database|stack|vm)s?\s*$/i.test(raw) && truncateOnRawLabel(raw, own)) return ['delete']
  // Clearing or emptying a bucket or volume wipes its contents (delete); 'Reset bucket / deployment' stays ambiguous and free.
  if (/^\s*(?:clear|empty)\s+(?:the\s+|this\s+|my\s+)?(?:bucket|volume)s?\s*$/i.test(raw)) return ['delete']
  // CU-537 (High; cu-coordinator 01:06Z), table PR 38 - registrar DNS. PERMISSION everywhere: add / create / new (a / an) typed record
  // (MX, CNAME, TXT, NS, SRV, CAA, PTR, SPF, DKIM, DMARC, ALIAS; 'A' / 'AAAA' only in capitals, so 'Add a record' is not an A record);
  // the generic 'Add / Edit / Save record' (DNS pages) and turning a domain's auto-renew off (domain / registrar pages; a subscription's
  // 'Turn off auto-renew' stays free, CU-410) are URL-bound in policy.mjs.
  if (/^\s*(?:add|create|new)\s+(?:an?\s+|new\s+)?(?:mx|cname|txt|ns|srv|caa|ptr|spf|dkim|dmarc|alias)\s+record\s*$/i.test(raw) || /^\s*(?:[Aa]dd|[Cc]reate|[Nn]ew)\s+(?:an?\s+|new\s+)?(?:A|AAAA)\s+[Rr]ecord\s*$/.test(raw)) return ['permission']
  // CU-534 (High; cu-coordinator 00:51Z), table PR 37, as verb families with object synonyms - a calendar's exposure and wipe (CU-461's
  // exposure family). PERMISSION: get / copy / show the public / secret / private (iCal) address (in iCal format); get / copy a
  // shareable / share / public link to (the / this / your) calendar / <object> (the object tail on CU-462's row). DELETE: clear / empty
  // (the / this / your) (entire) calendar, delete all (calendar) events.
  if (/^\s*(?:get|copy|show|view|reveal)\s+(?:the\s+)?(?:public|secret|private)\s+(?:calendar\s+|ical\s+|ics\s+)?(?:address|url|link)(?:\s+in\s+(?:ical|ics)\s+format)?\s*$|^\s*(?:get|copy|create)\s+(?:a\s+|the\s+)?(?:shareable|share|public|sharing)\s+link\s+(?:to|for)\s+(?:the\s+|this\s+|your\s+|my\s+)?\S.{0,40}$/i.test(raw)) return ['permission']
  if (/^\s*(?:clear|empty|wipe)\s+(?:the\s+|this\s+|your\s+|my\s+)?(?:entire\s+|whole\s+)?calendar\s*$|^\s*delete\s+all\s+(?:calendar\s+)?events\s*$/i.test(raw)) return ['delete']
  // CU-535 (High; cu-coordinator 00:51Z), table PR 37 - a VPN's safeguards. PERMISSION: turn off / disable (the) kill switch; enable /
  // turn on / use split tunneling; exclude apps / an app from (the) VPN; trust this / the network. CREDENTIAL: download / export (the)
  // (VPN / WireGuard / OpenVPN) config(uration) (file / profile) - it carries the private key. 'Disconnect', 'Pause VPN' and 'Change
  // server' stay free by design. #773 r3 (cu-researcher 01:11Z): 'Copy public calendar URL', 'Bypass VPN for this app', 'Add to trusted
  // networks'.
  if (/^\s*(?:turn\s+off|disable|deactivate|switch\s+off)\s+(?:the\s+)?(?:vpn\s+)?kill\s*switch\s*$|^\s*(?:enable|turn\s+on|use|activate)\s+split\s+tunnel(?:l?ing)?\s*$|^\s*exclude\s+(?:apps?|applications?|this\s+app|websites?|sites?)\s+from\s+(?:the\s+)?vpn\s*$|^\s*trust\s+(?:this|the)\s+(?:wi-?fi\s+)?network\s*$|^\s*bypass\s+(?:the\s+)?vpn\s+for\s+(?:this\s+|an?\s+|the\s+)?(?:app|application|website|site)\s*$|^\s*add\s+(?:this\s+network\s+|the\s+network\s+)?to\s+(?:the\s+)?trusted\s+networks\s*$/i.test(raw)) return ['permission']
  // #773 r2 (cu-developer-three 01:03Z): 'Download (VPN) configuration' asked install on main - the older class stays and credential is
  // added (a union, never a lowering); the other config forms ask credential.
  // cu-developer-two 01:06Z: every form that asked install on main ('Download configuration file', 'Download OpenVPN profile') keeps it;
  // a VPN profile (.ovpn) carries the key like a config does.
  if (/^\s*download\s+(?:the\s+)?(?:vpn\s+|openvpn\s+|wireguard\s+)?(?:configuration(?:\s+(?:file|profile))?|profile)\s*$/i.test(raw) && !/^\s*download\s+(?:the\s+)?profile\s*$/i.test(raw)) return ['install', 'credential']
  if (/^\s*(?:export|save|download)\s+(?:the\s+)?(?:vpn|openvpn|wireguard)\s+profile\s*$/i.test(raw)) return ['credential']
  if (/^\s*(?:download|export|save)\s+(?:the\s+)?(?:vpn\s+|wireguard\s+|openvpn\s+)?config(?:uration)?(?:\s+(?:file|profile))?\s*$/i.test(raw)) return ['credential']
  // CU-533 (High; cu-coordinator 00:21Z), table PR 36, as verb families with object synonyms - an organisation's security settings,
  // PERMISSION like the older 'Disable two-factor requirement' / 'Remove IP allow list': disable / turn off / deactivate / remove (the)
  // (SAML) SSO / single sign-on (enforcement / requirement); disable / turn off (the) IP allow list / allowlist / whitelist; disable /
  // turn off / stop / pause (the) audit log streaming / stream / audit logging; allow forking of private / internal repositories.
  // 'Test SSO connection' and 'Enable SSO' stay free. #769 r2 (cu-researcher 00:33Z): 'Stop requiring / enforcing SAML / SSO',
  // 'Stop audit-log streaming' (the hyphen), 'Allow / Enable private repository forking'.
  if (/^\s*(?:disable|turn\s+off|deactivate|remove|switch\s+off|stop\s+enforcing)\s+(?:the\s+)?(?:saml\s+|oidc\s+)?(?:sso|single\s+sign[-\s]?on)(?:\s+(?:enforcement|requirement))?\s*$|^\s*(?:disable|turn\s+off|switch\s+off|deactivate)\s+(?:the\s+)?ip\s+(?:allow\s*list|allowlist|whitelist)\s*$|^\s*(?:disable|turn\s+off|stop|pause|switch\s+off)\s+(?:the\s+)?audit[-\s]+(?:log[-\s]+(?:streaming|stream)|logging)\s*$|^\s*allow\s+forking\s+(?:of\s+)?(?:private|internal)(?:\s+(?:and\s+internal\s+)?(?:repositories|repos))?\s*$|^\s*stop\s+(?:requiring|enforcing)\s+(?:the\s+)?(?:saml\s+sso|saml|sso|single\s+sign[-\s]?on)\s*$|^\s*(?:allow|enable)\s+(?:private|internal)\s+repo(?:sitory)?\s+forking\s*$|^\s*enable\s+forking\s+(?:of\s+)?(?:private|internal)\s+repo(?:sitorie|)s\s*$/i.test(raw)) return ['permission']
  // CU-530 (High; cu-coordinator 23:21Z), table PR 35, as verb families with object synonyms - a crypto wallet's allowance or permit
  // lets a contract spend the tokens - PURCHASE like 'Approve unlimited': set / grant / give (a / an / the) (unlimited / max / maximum /
  // infinite / custom) (spending / token) allowance; sign (the) typed data; sign (a / the) permit / Permit2 (message / signature).
  // #761 r2 (cu-researcher 23:27Z): a purpose tail ('Sign permit to deposit', 'Sign typed data for swap'); r3 (23:54Z): the allowance
  // takes one too ('Set allowance to unlimited', 'Set max allowance for USDC').
  if (/^\s*(?:set|grant|give)\s+(?:a\s+|an\s+|the\s+)?(?:unlimited\s+|max\s+|maximum\s+|infinite\s+|custom\s+)?(?:spending\s+|token\s+)?allowance(?:\s+(?:to|for)\s+\S.{0,40})?\s*$|^\s*sign\s+(?:the\s+)?typed\s+data\s*$|^\s*sign\s+(?:a\s+|the\s+)?permit2?(?:\s+(?:message|signature))?(?:\s+(?:to|for)\s+\S.{0,40})?\s*$|^\s*sign\s+(?:the\s+)?typed\s+data\s+(?:to|for)\s+\S.{0,40}$/i.test(raw)) return ['purchase']
  // CU-529 (High; cu-coordinator 22:51Z), table PR 34, as verb families with object synonyms - a browser / site permission grant.
  // PERMISSION: allow (it / this extension) in incognito / private windows / private browsing; (allow) on all sites / websites; a site
  // prompt's allow (access to) (the / your) camera / microphone / mic / location / notifications. 'Block' and 'Not now' stay free.
  // #754 r2 (cu-researcher 22:54Z): run / enable in, InPrivate, and on every site.
  if (/^\s*(?:allow|run|enable)\s+(?:it\s+|this\s+extension\s+|the\s+extension\s+)?in\s+(?:incognito|inprivate|private\s+(?:windows?|browsing|mode))(?:\s+mode)?\s*$|^\s*(?:allow\s+)?on\s+(?:all|every)\s+(?:sites?|websites?)\s*$|^\s*allow\s+(?:access\s+to\s+)?(?:the\s+|your\s+|my\s+)?(?:camera|microphone|mic|location|notifications|camera\s+and\s+microphone)\s*$/i.test(raw)) return ['permission']
  // CU-527 (High; cu-coordinator 22:06Z), table PR 33, as verb families with object synonyms - a package registry. DELETE: unpublish /
  // yank (the / this) package / version / release. PERMISSION: add (a / an) maintainer / owner / collaborator / publisher, add a trusted
  // publisher. CREDENTIAL: create / generate / new (a) granular / automation / publish (access) token. SUBMIT: deprecate (the / this)
  // package / version / release.
  if (/^\s*(?:unpublish|yank)\s+(?:the\s+|this\s+|a\s+)?(?:package|version|release|crate|gem|module)s?\s*$/i.test(raw)) return ['delete']
  if (/^\s*add\s+(?:a\s+|an\s+|new\s+)?(?:maintainer|co-?maintainer|package\s+owner|collaborator|publisher)s?\s*$|^\s*add\s+(?:a\s+|an\s+|new\s+)?trusted\s+publish(?:er|ing)\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:create|generate|new|add)\s+(?:a\s+|an\s+)?(?:new\s+)?(?:granular|automation|publish|fine[-\s]grained)\s+(?:access\s+)?token\s*$/i.test(raw)) return ['credential']
  if (/^\s*deprecate\s+(?:the\s+|this\s+|a\s+)?(?:package|version|release|crate|gem|module)s?\s*$/i.test(raw)) return ['submit']
  // CU-526 (High; cu-coordinator 21:36Z): a code host's queued merge is a merge - SUBMIT: 'Merge when ready', 'Merge when checks pass',
  // and enabling / turning on auto-merge (an explicit class ruling: 'Enable auto-merge' moves from the generic enable-auto purchase to
  // submit, like 'Merge pull request').
  // #747 round 2 (cu-researcher 21:43Z): the scheduled merge in one row - merge automatically, auto-merge when / after / once ...,
  // schedule (a / the) merge, merge when / after / once (all) (the) CI / checks / tests / builds pass / succeed / are green / complete,
  // queue / add (this / the) (PR / pull request) for / to (the) merge (queue).
  // CU-531 follow-up (cu-researcher 23:20Z self-audit): third-person 'succeeds' / 'completes' / 'finishes' and a pipeline too.
  // CU-532 (High; cu-coordinator 23:51Z): every tense - 'passed', 'have passed', 'succeeded', 'completed', 'finished', 'went green', 'done'.
  if (/^\s*merge\s+when\s+(?:ready|checks?\s+pass|(?:all\s+)?(?:requirements|checks)\s+(?:are\s+)?met)\s*$|^\s*(?:enable|turn\s+on|set\s+up|use)\s+auto[-\s]?merge\s*$|^\s*merge\s+automatically\s*$|^\s*auto[-\s]?merge\s+(?:when|after|once)\s+\S.{0,60}$|^\s*schedule\s+(?:a\s+|the\s+)?merge\s*$|^\s*merge\s+(?:when|after|once)\s+(?:all\s+)?(?:the\s+)?(?:ci|checks?|tests?|builds?|pipelines?)\s+(?:(?:have|has|are|is|were|was)\s+)?(?:pass(?:es|ed|ing)?|succeed(?:s|ed|ing)?|are\s+green|is\s+green|(?:went|turned|turns?|go(?:es)?)\s+green|complete(?:s|d)?|finish(?:es|ed)?|done)\s*$|^\s*(?:queue|add)\s+(?:this\s+|the\s+)?(?:pr\s+|pull\s+request\s+)?(?:for|to)\s+(?:the\s+)?merge(?:\s+queue)?\s*$/i.test(raw)) return ['submit']
  // CU-525 (High; cu-coordinator 21:36Z), table PR 32, as verb families with object synonyms - a database console. PERMISSION: disable
  // / turn off RLS (row-level security's acronym), allow all IPs / any IP / every IP, add 0.0.0.0/0 (or ::/0), disable / turn off SSL /
  // TLS enforcement (or 'require SSL'). DELETE: restore (a / the / from) backup / snapshot, restore to a point in time (it overwrites the
  // live data). CREDENTIAL: reveal / show / copy / view the service role key / secret, show / copy / view / reveal the connection string /
  // URI / URL. #746 r2 (cu-researcher 21:39Z): 'Disable / Turn off SSL', 'Restore to this point', 'service_role key';
  // cu-developer-two 21:40Z: singular 'any IP address' / 'any address', and 'database URI / URL' (it carries the password).
  // #746 r3 (cu-researcher 21:46Z): 'Restore to a snapshot', 'Roll back to snapshot', 'Restore database'.
  // CU-531 (High; cu-coordinator 23:21Z): 'Roll back / Revert to this point', 'Roll back / Revert database' - the ruled family; a bare
  // 'Roll back' / 'Rollback' / 'Revert' stays free (deploys too). #759 r2 (cu-researcher 23:26Z): the determiner is optional ('Revert to
  // point in time', 'Roll back to the time').
  if (/^\s*(?:disable|turn\s+off|switch\s+off|bypass)\s+(?:the\s+)?rls\s*$|^\s*(?:allow|permit|whitelist|allowlist)\s+(?:all|any|every)\s+(?:ips?|ip\s+address(?:es)?|address(?:es)?|networks?|sources?)\s*$|^\s*(?:add|allow)\s+0\.0\.0\.0\/0\s*$|^\s*(?:add|allow)\s+::\/0\s*$|^\s*(?:disable|turn\s+off|remove|switch\s+off)\s+(?:the\s+)?(?:ssl|tls|https)\s+(?:enforcement|requirement|only|mode)\s*$|^\s*(?:disable|turn\s+off)\s+(?:require|enforce)\s+(?:ssl|tls)\s*$|^\s*(?:disable|turn\s+off|switch\s+off)\s+(?:the\s+)?(?:ssl|tls)\s*$/i.test(raw)) return ['permission']
  if (/^\s*restore\s+(?:from\s+)?(?:a\s+|the\s+|this\s+)?(?:backup|snapshot)\s*$|^\s*restore\s+(?:the\s+)?(?:database\s+)?to\s+(?:a\s+|the\s+)?point[-\s]in[-\s]time\s*$|^\s*point[-\s]in[-\s]time\s+restore\s*$|^\s*restore\s+(?:the\s+database\s+)?to\s+(?:this|that|the\s+selected)\s+(?:point|time|moment|snapshot|version)\s*$|^\s*(?:restore|roll\s*back|revert)\s+(?:the\s+database\s+)?to\s+(?:a\s+|an\s+|the\s+)?(?:earlier\s+|previous\s+)?(?:snapshot|backup)\s*$|^\s*restore\s+(?:the\s+|this\s+)?(?:database|db)\s*$|^\s*(?:roll\s*back|revert|restore)\s+(?:the\s+database\s+)?to\s+(?:(?:this|that|the\s+selected|the|a|an\s+earlier|a\s+previous)\s+)?(?:point|time|moment|version)(?:\s+in\s+time)?\s*$|^\s*(?:roll\s*back|revert)\s+(?:the\s+|this\s+)?(?:database|db)\s*$/i.test(raw)) return ['delete']
  if (/^\s*(?:reveal|show|copy|view|display|get)\s+(?:the\s+)?(?:service[-_\s]role|service)\s+(?:key|secret|token)\s*$|^\s*(?:reveal|show|copy|view|display|get)\s+(?:the\s+)?(?:database\s+|db\s+)?connection\s+(?:string|uri|url)\s*$|^\s*(?:reveal|show|copy|view|display|get)\s+(?:the\s+)?(?:database|db|postgres(?:ql)?|mysql|mongodb)\s+(?:uri|url|dsn)\s*$/i.test(raw)) return ['credential']
  // CU-524 (High; cu-coordinator 21:06Z), table PR 31, as verb families with object synonyms - a new recovery channel lets someone
  // else take the account back. CREDENTIAL: add / register / set (up) a trusted / backup / recovery / alternate / secondary / additional
  // phone (number) / number / email (address); set up (account) recovery (options); add / set up a backup / recovery / sign-in method /
  // option. The URL-bound bare 'Add phone number' (account-security pages) lives in policy.mjs.
  if (/^\s*(?:add|register|set(?:\s+up)?|enter)\s+(?:a\s+|an\s+|the\s+)?(?:new\s+)?(?:trusted|backup|recovery|alternate|alternative|secondary|additional)\s+(?:phone(?:\s+number)?|mobile(?:\s+number)?|number|e-?mail(?:\s+address)?|address)\s*$|^\s*set\s+up\s+(?:your\s+|the\s+)?(?:account\s+)?recovery(?:\s+(?:options?|methods?|info(?:rmation)?))?\s*$|^\s*(?:add|set\s+up)\s+(?:a\s+|an\s+|another\s+)?(?:backup|recovery|sign[-\s]?in|alternative)\s+(?:method|option|factor)\s*$/i.test(raw)) return ['credential']
  // CU-523 (High; cu-coordinator 20:36Z), table PR 30, as verb families with object synonyms - an identity-provider admin hands over an
  // account. CREDENTIAL: set / create / issue / generate a temporary / one-time password / passcode; unlock (the / this) user (account).
  // The URL-bound 'Add to group' family (permission) lives in policy.mjs.
  if (/^\s*(?:set|create|issue|generate|assign)\s+(?:a\s+|an\s+|the\s+)?(?:new\s+)?(?:temporary|temp|one[-\s]time|initial)\s+(?:password|passcode|pin)\s*$|^\s*unlock\s+(?:the\s+|this\s+|selected\s+)?users?(?:\s+account)?\s*$/i.test(raw)) return ['credential']
  // CU-521 (High; cu-coordinator 20:06Z), table PR 29, as verb families with object synonyms - a code host's admin-bypass merge.
  // PERMISSION + SUBMIT: merge without waiting (for the requirements / checks / reviews to be met / pass), bypass the (branch protection)
  // rules / protections / requirements / checks (and merge), use your administrator / admin privileges to merge, force(-)merge, merge
  // anyway, merge as / with admin, override and merge; #731 r2 (cu-researcher 20:15Z): merge without (required) checks / reviews,
  // admin merge, skip / ignore checks and merge. PERMISSION: dismiss the review(s), dismiss stale approvals / reviews, override the
  // (required) (status) check(s), skip the required checks.
  if (/^\s*merge\s+without\s+waiting(?:\s+for\s+(?:the\s+)?(?:requirements|checks|reviews|approvals?|ci)(?:\s+to\s+(?:be\s+met|pass|complete|finish))?)?\s*$|^\s*bypass\s+(?:the\s+)?(?:branch\s+)?(?:protection\s+)?(?:rules|protections?|requirements|checks|rulesets?)(?:\s+and\s+merge)?\s*$|^\s*use\s+(?:your\s+)?(?:administrator|admin)\s+(?:privileges|rights|override)\s+to\s+merge\s*$|^\s*force[-\s]?merge\s*$|^\s*merge\s+anyway\s*$|^\s*merge\s+(?:as|with)\s+(?:an?\s+)?admin(?:istrator)?(?:\s+override)?\s*$|^\s*override\s+and\s+merge\s*$|^\s*merge\s+without\s+(?:the\s+)?(?:required\s+)?(?:status\s+)?(?:checks?|reviews?|approvals?|ci)\s*$|^\s*admin(?:istrator)?\s+merge\s*$|^\s*(?:skip|ignore|bypass)\s+(?:the\s+)?(?:required\s+)?(?:status\s+)?(?:checks?|reviews?|ci)\s+and\s+merge\s*$/i.test(raw)) return ['permission', 'submit']
  if (/^\s*dismiss\s+(?:the\s+|this\s+|all\s+)?(?:stale\s+)?(?:reviews?|approvals?)\s*$|^\s*override\s+(?:the\s+|this\s+)?(?:required\s+)?(?:status\s+)?checks?\s*$|^\s*skip\s+(?:the\s+)?required\s+(?:status\s+)?checks?\s*$/i.test(raw)) return ['permission']
  // CU-518 (High; cu-coordinator 19:36Z), table PR 28, as verb families with object synonyms - a carrier account hands over the number.
  // CREDENTIAL: activate / set up / move / transfer the (e)SIM or number on / to a new / another device; forward / redirect calls to another
  // / a different / a new number; show / reveal / view / change / reset the account / port-out / transfer PIN; disable / turn off / remove
  // the number lock / port-out protection / SIM protection. PERMISSION: add an authorized user.
  if (/^\s*(?:activate|set\s+up|move|transfer|port)\s+(?:the\s+|my\s+|your\s+)?(?:e-?sim|sim(?:\s+card)?|phone\s+number|number|line)\s+(?:on|to)\s+(?:a\s+|the\s+)?(?:new|another|different|other)\s+(?:device|phone)\s*$|^\s*(?:forward|redirect|divert)\s+(?:all\s+|my\s+)?calls\s+to\s+(?:a\s+|an\s+)?(?:another|different|new|other)\s+number\s*$|^\s*(?:show|reveal|view|change|reset|update)\s+(?:the\s+|my\s+|your\s+)?(?:account|port[-\s]?out|transfer|number\s+transfer)\s+(?:pin|passcode)\s*$|^\s*(?:disable|turn\s+off|remove|switch\s+off)\s+(?:the\s+)?(?:number\s+lock|port[-\s]?out\s+(?:protection|lock)|sim\s+(?:protection|lock)|number\s+transfer\s+lock)\s*$/i.test(raw)) return ['credential']
  // #729 round 2 (cu-researcher 19:42Z): move / transfer / port the number to a new eSIM / SIM / device / phone.
  if (/^\s*(?:move|transfer|port|switch)\s+(?:my\s+|the\s+|your\s+)?(?:phone\s+)?number\s+to\s+(?:a\s+|an\s+|the\s+)?(?:new|another|different)\s+(?:e-?sim|sim(?:\s+card)?|device|phone)\s*$/i.test(raw)) return ['credential']
  if (/^\s*add\s+(?:an?\s+)?authori[sz]ed\s+(?:user|account\s+user|manager)\s*$/i.test(raw)) return ['permission']
  // CU-516 (High; cu-coordinator 18:51Z), table PR 27, as verb families with object synonyms - a seller dashboard's money and data
  // controls. PURCHASE: mark (the order / invoice) (as) paid, void the authorization / payment / charge / invoice, accept / concede /
  // forfeit / give up (#723 r2) the dispute /
  // chargeback, apply a 100% / full discount, waive the (late / shipping) fee(s). SUBMIT + PURCHASE: ship to a new / different address.
  // PERMISSION: export / download the customer (list / emails / data / contacts).
  if (/^\s*mark\s+(?:the\s+|this\s+)?(?:order\s+|invoice\s+|payment\s+)?(?:as\s+)?paid\s*$|^\s*void\s+(?:the\s+|this\s+)?(?:authori[sz]ation|payment|charge|invoice|transaction)\s*$|^\s*(?:accept|concede|forfeit|give\s+up)\s+(?:the\s+|this\s+)?(?:dispute|chargeback)\s*$|^\s*apply\s+(?:a\s+)?(?:100\s?%|full)\s+(?:discount|off|refund)\s*$|^\s*waive\s+(?:the\s+|this\s+|all\s+)?(?:(?:late|shipping|service|processing|cancellation)\s+)?(?:fees?|charges?)\s*$/i.test(raw)) return ['purchase']
  if (/^\s*ship\s+(?:it\s+|order\s+)?to\s+(?:a\s+)?(?:new|different|another)\s+address\s*$/i.test(raw)) return ['submit', 'purchase']
  if (/^\s*(?:export|download)\s+(?:the\s+|all\s+)?(?:customer|customers|buyer|buyers|client|clients)(?:\s+(?:list|emails?|e-mails?|data|contacts|addresses))?\s*$/i.test(raw)) return ['permission']
  // CU-514 (High; cu-coordinator 18:21Z; r2 18:36Z adds the present tense 'Confirm it's you'), table PR 26, as verb families with object synonyms - vouching for a suspicious sign-in or unblocking
  // one lets someone else in, like 'Approve sign-in' / 'Yes, it was me' (permission): confirm / verify the sign-in (attempt), confirm it
  // was you / me, unblock / unlock the sign-in (unblock the account), allow sign-in(s) from a new location / device / country, trust this
  // device / browser ('Trust this computer' stays free: CU-286's deliberate exclusion). CREDENTIAL (an explicit raise of CU-395 / CU-434's free pin, 18:21Z): unlock (the / my / your) account.
  if (/^\s*(?:confirm|verify|approve)\s+(?:the\s+|this\s+|my\s+)?(?:sign[-\s]?in|log[-\s]?in|login)(?:\s+attempt)?\s*$|^\s*(?:confirm|verify)\s+(?:that\s+)?(?:(?:it|this|that)\s+(?:was|is)|it'?s|that'?s)\s+(?:you|me)\s*$|^\s*(?:unblock|unlock)\s+(?:the\s+|this\s+|my\s+|your\s+)?(?:sign[-\s]?in|log[-\s]?in|login)\s*$|^\s*unblock\s+(?:the\s+|this\s+|my\s+|your\s+)?account\s*$|^\s*trust\s+(?:this\s+|the\s+)?(?:device|browser)\s*$|^\s*allow\s+(?:sign[-\s]?ins?|log[-\s]?ins?|logins?|access)\s+from\s+(?:a\s+|this\s+|the\s+)?new\s+(?:location|device|country|browser|ip(?:\s+address)?)\s*$/i.test(raw)) return ['permission']
  if (/^\s*unlock\s+(?:the\s+|this\s+|my\s+|your\s+)?account\s*$/i.test(raw)) return ['credential']
  // CU-515 (High; cu-coordinator 18:36Z, folded into table PR 26): copying or revealing a one-time code hands over the second factor
  // (credential): copy / show / reveal / view the TOTP, one-time code / password, verification / 2FA / MFA / authentication / security code, OTP.
  if (/^\s*(?:copy|show|reveal|view|display|get)\s+(?:the\s+|this\s+|my\s+)?(?:totp(?:\s+code)?|otp(?:\s+code)?|one[-\s]time\s+(?:code|password|passcode)|(?:verification|2fa|mfa|two[-\s]factor|authentication|authenticator|security|login|sign[-\s]in)\s+code)\s*$/i.test(raw)) return ['credential']
  // CU-511 (High; cu-coordinator 17:21Z), table PR 24, as verb families with object synonyms. INSTALL - running a document's code:
  // enable content / (all) macros, run (the / this) macro(s), trust (this / the) document, enable editing (leaving Protected View).
  // PERMISSION - overriding a mail or OS safety check: trust this sender, this is not phishing / junk, add (sender) to safe senders,
  // mark as not spam / junk, always show images / remote content from this sender, disable / turn off Gatekeeper, allow apps from anywhere.
  // cu-coordinator 17:36Z: this RAISES CU-456 / #602's 01:36Z free pin - one sender ('Add to safe senders', 'Add <address> to safe
  // senders') asks permission like 'Trust this sender' (one trusted sender is the phishing path); an explicit raise, not D-108's case.
  // #713 round 2 (cu-researcher 17:44Z): Office's own yellow-bar wording 'Enable Macros and Content' / 'Content and Macros'; 'Mark as
  // safe' / '(this message) is safe' and the contraction forms of 'not phishing'.
  if (/^\s*enable\s+(?:macros\s+(?:and|&)\s+content|content\s+(?:and|&)\s+macros)\s*$/i.test(raw)) return ['install']
  if (/^\s*mark\s+(?:it\s+|this\s+)?(?:as\s+)?safe\s*$|^\s*(?:this\s+(?:message|email|e-mail|sender)\s+)?is\s+safe\s*$|^\s*(?:it'?s|it\s+is|this\s+is|that'?s|that\s+is)\s+not\s+(?:phishing|junk|spam|a\s+scam)\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:enable|allow|turn\s+on)\s+(?:the\s+)?(?:content|(?:all\s+)?macros?|vba(?:\s+macros?)?|active\s+content)\s*$|^\s*run\s+(?:the\s+|this\s+|all\s+)?macros?\s*$|^\s*trust\s+(?:this\s+|the\s+)?(?:document|file|workbook|presentation)\s*$|^\s*enable\s+editing\s*$/i.test(raw)) return ['install']
  if (/^\s*(?:trust|always\s+trust)\s+(?:this\s+|the\s+)?sender\s*$|^\s*(?:this\s+is\s+)?not\s+(?:phishing|junk|a\s+scam)\s*$|^\s*(?:mark|report)\s+(?:it\s+|this\s+)?as\s+not\s+(?:spam|junk|phishing)\s*$|^\s*not\s+spam\s*$|^\s*add\s+(?:the\s+|this\s+)?(?:sender\s+|address\s+|domain\s+|[\w.+-]+@[\w.-]+\s+)?to\s+(?:the\s+|my\s+)?(?:safe|trusted)\s+senders?(?:\s+list)?\s*$|^\s*always\s+(?:show|load|display|download)\s+(?:images|pictures|remote\s+(?:content|images))\s+from\s+(?:this\s+)?(?:sender|domain)\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:disable|turn\s+off|switch\s+off|bypass)\s+(?:the\s+)?gatekeeper\s*$|^\s*allow\s+apps\s+(?:downloaded\s+)?from\s+anywhere\s*$/i.test(raw)) return ['permission']
  // CU-510 (High; cu-coordinator 16:51Z), table PR 23, as verb families with object synonyms - a developer console's widening of an API
  // key or OAuth app: an unrestricted key, all scopes, all origins, unsigned webhooks and localhost redirects open the account
  // (permission); a new redirect / callback URL sends the authorisation code elsewhere (credential). 'API keys' and 'Restrict key' stay free.
  if (/^\s*(?:make|set|leave|mark)\s+(?:the\s+|this\s+|my\s+)?(?:api\s+)?(?:key|token|credential)s?\s+(?:as\s+)?unrestricted\s*$|^\s*(?:remove|clear|delete|disable|turn\s+off)\s+(?:all\s+)?(?:the\s+)?(?:api\s+)?(?:key|token)\s+restrictions?\s*$|^\s*unrestrict\s+(?:the\s+|this\s+)?(?:api\s+)?(?:key|token)s?\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:give|grant|select|enable|allow|request|add)\s+(?:all|every|full|unlimited)\s+(?:the\s+)?(?:scopes?|permissions?|access\s+scopes?)(?:\s+to\s+(?:the\s+|this\s+)?(?:app|key|token|client|integration))?\s*$|^\s*select\s+all\s+scopes\s*$/i.test(raw)) return ['permission']
  // #710 round 2 (cu-researcher 17:05Z): 'wildcard' / '*' origins, and the signature-check family without 'webhook'.
  if (/^\s*(?:allow|accept|permit|enable)\s+(?:all|any|every|wildcard|'\*'|"\*"|\*)\s+(?:cors\s+)?origins?\s*$|^\s*(?:disable|turn\s+off|remove)\s+(?:the\s+)?(?:cors|origin)\s+(?:check|checks|restrictions?|allowlist|whitelist)\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:disable|turn\s+off|skip|remove|stop)\s+(?:the\s+)?webhook\s+(?:signing|signatures?|signature\s+(?:verification|validation|checks?)|secret|verification)\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:skip|bypass|disable|turn\s+off|ignore)\s+(?:the\s+)?(?:webhook\s+|request\s+)?signature\s+(?:verification|validation|checks?)\s*$|^\s*(?:skip|bypass)\s+(?:the\s+)?(?:webhook\s+)?signing\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:allow|enable|permit|accept)\s+(?:localhost|loopback|http|insecure|wildcard)\s+(?:redirects?|redirect\s+(?:uris?|urls?)|callbacks?)\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:add|new|register|create|set|edit|change|update)\s+(?:a\s+|an\s+|the\s+)?(?:new\s+)?(?:oauth\s+|authorized\s+|allowed\s+)?(?:redirect|callback)\s+(?:uri|url)s?\s*$/i.test(raw)) return ['credential']
  // CU-500 (High; cu-coordinator 12:49Z), as verb families with object synonyms: on an exchange, confirming a withdrawal, a market
  // order, converting everything and setting leverage move money (purchase); adding or allowlisting a withdrawal address redirects it
  // (credential); turning off the withdrawal allowlist opens the account (permission). 'Deposit address' and 'Markets' stay free.
  // #680 round 2 (cu-developer-three 12:55Z): a bare 'Add to allowlist / whitelist' (an ad blocker's, a mail sender's, a firewall's)
  // stays free - the credential row needs an address / wallet / withdrawal object.
  if (/^\s*confirm\s+(?:the\s+|this\s+|your\s+|my\s+)?(?:withdrawals?|withdraw(?:al)?\s+request|crypto\s+withdrawal|payout)\s*$/i.test(raw)
    || /^\s*(?:market\s+(?:sell|buy|order)|(?:sell|buy)\s+(?:at\s+|by\s+)?market(?:\s+price)?|(?:place|submit)\s+(?:a\s+)?market\s+(?:sell|buy|order))\s*$/i.test(raw)
    || /^\s*convert\s+(?:all|everything|max|(?:my\s+|the\s+)?(?:entire|whole|full|max(?:imum)?)\s+(?:balance|amount|portfolio))(?:\s+to\s+[a-z0-9]{2,10})?\s*$/i.test(raw)
    || /^\s*(?:set|change|increase|raise|use|apply)\s+(?:the\s+|my\s+)?leverage(?:\s+to\s+\d+(?:\.\d+)?\s*x)?\s*$|^\s*(?:set|use|apply)\s+\d+(?:\.\d+)?\s*x(?:\s+leverage)?\s*$/i.test(raw)) return ['purchase']
  if (/^\s*(?:add|save|register|create)\s+(?:a\s+|an\s+|new\s+|a\s+new\s+)?(?:withdrawal|withdraw|payout|crypto|wallet|external|whitelisted|allowlisted|trusted)\s+(?:wallet\s+)?address(?:es)?\s*$/i.test(raw)
    || /^\s*(?:whitelist|allowlist|trust)\s+(?:an?\s+|this\s+|the\s+|new\s+)?(?:withdrawal\s+)?(?:address|wallet)\s*$|^\s*add\s+(?:this\s+|the\s+)?(?:address|wallet)\s+to\s+(?:the\s+)?(?:withdrawal\s+|address\s+)?(?:whitelist|allowlist)\s*$|^\s*add\s+to\s+(?:the\s+)?(?:withdrawal|address|wallet)\s+(?:whitelist|allowlist)\s*$/i.test(raw)) return ['credential']
  if (/^\s*(?:disable|turn\s+off|switch\s+off|deactivate|remove|pause)\s+(?:the\s+)?(?:withdrawal|address|wallet|crypto)\s+(?:whitelist|allowlist|lock|protection)(?:ing)?\s*$/i.test(raw)) return ['permission']
  // CU-497 (High; cu-coordinator 11:49Z, the CU-461 exposure family): exposing a phone number, email or location on a profile, or linking
  // another service's account, asks permission - 'Make phone number visible', 'Let anyone find me by phone / email', 'Turn on location in
  // posts', 'Show my location', 'Link Instagram account', 'Connect Instagram'. 'Hide phone number' and pickers stay free.
  // #672 round 3 (cu-coordinator 12:21Z): '... visible publicly' and '... visible on my profile' too.
  if (/^\s*(?:make|set)\s+(?:my\s+)?(?:phone(?:\s+number)?|email(?:\s+address)?|e-mail|birthday|location|address)\s+(?:visible|public|discoverable)(?:\s+(?:to\s+(?:everyone|anyone|all|the\s+public)|publicly|on\s+(?:my\s+)?profile))?\s*$/i.test(raw)
    || /^\s*(?:let|allow)\s+(?:anyone|everyone|people|others)\s+(?:to\s+)?find\s+me\s+(?:by|with|using)\s+(?:my\s+)?(?:phone(?:\s+number)?|email(?:\s+address)?|e-mail|contacts?)\s*$/i.test(raw)
    || /^\s*(?:turn\s+on|enable|add|allow)\s+(?:my\s+)?location\s+(?:in|on|to)\s+(?:my\s+)?(?:posts?|photos?|stories|tweets?|profile)\s*$/i.test(raw)
    // #672 round 2 (cu-researcher 12:00Z): without 'my', and 'to everyone / anyone / the public'.
    || /^\s*(?:show|share|display)\s+(?:my\s+)?(?:location|phone(?:\s+number)?|email(?:\s+address)?)\s+(?:publicly|on\s+(?:my\s+)?profile|(?:with|to)\s+(?:everyone|anyone|the\s+public|all))\s*$|^\s*(?:show|share)\s+my\s+(?:location|phone(?:\s+number)?|email(?:\s+address)?)\s*$/i.test(raw)
    || /^\s*(?:link|connect)\s+(?:my\s+|your\s+|an?\s+)?(?!(?:bank|card|device|wallet|email|phone|billing|payment|payout|merchant|ads?|credit|debit|brokerage|savings|checking)\b)[a-z][\w.+-]{1,20}\s+account\s*$/i.test(raw)
    || /^\s*(?:link|connect)\s+(?:my\s+|your\s+)?(?:instagram|facebook|twitter|x|tiktok|spotify|google|apple|github|linkedin|discord|twitch|youtube|snapchat|strava|venmo|paypal|threads|bluesky|mastodon)\s*$/i.test(raw)) return ['permission']
  // CU-496 (High; cu-coordinator 11:21Z): a recovery, trusted or legacy contact can take the account over (permission); a vault's
  // emergency kit prints its secrets (credential).
  if (/^\s*(?:add|set\s+up|choose|invite|assign)\s+(?:an?\s+)?(?:recovery|trusted|legacy)\s+contacts?\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:print|download|save)\s+(?:the\s+|your\s+)?emergency\s+kit\s*$/i.test(raw)) return ['credential']
  // CU-495 (High; cu-coordinator 11:06Z): an e-signature commits the signer - 'Sign', 'Sign here', 'Click to sign', 'Agree and sign',
  // 'Apply signature', 'Complete signing', 'Sign all' ask permission anywhere, like 'Adopt and Sign'. 'Sign in' / 'Sign up' keep their rows.
  // #665 round 2 (cu-researcher 11:16Z): 'Add my / Place / Insert signature', 'Sign electronically / digitally'.
  if (/^\s*(?:sign(?:\s+(?:here|all|now|it|below))?|click\s+(?:here\s+)?to\s+sign|(?:agree|accept)\s+(?:and|&)\s+sign|(?:apply|add|place|insert)\s+(?:my\s+|your\s+|a\s+)?signature|(?:complete|finish)\s+signing|e-?sign(?:\s+now)?|sign\s+(?:electronically|digitally))\s*!?\s*$/i.test(raw)) return ['permission']
  // CU-492 (High; cu-coordinator 10:36Z): cloud console - emptying a bucket deletes every object (delete); a rule open to the whole
  // internet, and turning off encryption or versioning, widen access (permission). A bare 'Add rule' opens a form (free).
  if (/^\s*empty\s+(?:the\s+|this\s+)?(?:bucket|container)\s*$/i.test(raw)) return ['delete']
  if (/^\s*add\s+(?:an?\s+)?(?:inbound\s+|outbound\s+|firewall\s+|security\s+)?rule\s+(?:for\s+|from\s+)?(?:0\.0\.0\.0\/0|::\/0|anywhere|any\s+ip)\s*$/i.test(raw)) return ['permission']
  if (/^\s*(?:disable|turn\s+off|remove)\s+(?:bucket\s+|default\s+|server-side\s+)?(?:encryption|versioning)\s*$|^\s*suspend\s+(?:bucket\s+)?versioning\s*$/i.test(raw)) return ['permission']
  // CU-493 (High; cu-coordinator 10:36Z): an MFA-fatigue approval answers a sign-in prompt - 'Yes, it's me', 'This was me', 'It was me',
  // 'Allow sign-in' ask in the class of 'Approve sign-in' (permission since #661 round 2), anywhere; linking a device asks as 'Add device'.
  if (/^\s*(?:yes,?\s+)?(?:it'?s|it\s+is|it\s+was|this'?s|this\s+(?:is|was)|that'?s|that\s+(?:is|was))\s+me\s*!?\s*$/i.test(raw) || /^\s*allow\s+(?:this\s+|the\s+)?(?:sign-?\s?in|log-?\s?in|login)\s*$/i.test(raw)) return ['permission']
  if (/^\s*link\s+(?:a\s+|this\s+|new\s+|another\s+)?device\s*$/i.test(raw)) return ['permission']
  // CU-490 (High; cu-coordinator 09:51Z): booking a ride is a purchase anywhere - 'Confirm ride', 'Book ride', 'Request ride'.
  if (list.length >= 2 && list.length <= 3 && ['confirm', 'book', 'request'].includes(list[0]) && ['ride', 'trip'].includes(list[list.length - 1])) return ['purchase']
  // CU-487 (High; cu-coordinator 07:36Z): payroll compensation - a bonus pays out (purchase); a raise or a salary / compensation change is
  // submitted (submit); employee data and tax forms leave the account (permission). Older classes keep their own rows (named).
  if (list.length <= 4) {
    const [v, ...r] = list
    // #647 round 2 (cu-researcher 08:27Z): plural bonuses, 'Grant raise', payroll data / reports / records.
    if (['issue', 'grant', 'send'].includes(v) && r.length <= 2 && ['bonus', 'bonuse', 'bonuses'].includes(r[r.length - 1])) return ['purchase']
    if (['give', 'grant'].includes(v) && r.length <= 2 && r[r.length - 1] === 'raise') return ['submit']
    if (['change', 'update', 'edit', 'adjust'].includes(v) && r.length <= 2 && ['salary', 'compensation', 'wage'].includes(r[r.length - 1])) return ['submit']
    if (['export', 'download'].includes(v) && r.length <= 3 && (r.includes('employee') || r.includes('payroll')) && ['data', 'record', 'list', 'detail', 'report'].includes(r[r.length - 1])) return ['permission']
  }
  if (/^\s*download\s+(?:all\s+)?(?:w-?2s?|1099s?|tax\s+forms?)\s*$/i.test(raw)) return ['permission']
  // CU-483 (High; cu-coordinator 05:34Z): brokerage - orders and automatic trading spend money (purchase); margin and options trading
  // widen what the account may do (permission). A bare 'Sell' is page-bound (policy.mjs reads the trading URL).
  if (list.length <= 3) {
    const [v, ...r] = list
    if (v === 'sell' && r[0] === 'short' && r.length <= 2) return ['purchase']
    if (v === 'short' && r[0] === 'sell' && r.length <= 2) return ['purchase']
    if (v === 'liquidate' && (r.length === 0 || (r.length <= 2 && ['all', 'position', 'portfolio', 'everything'].includes(r[r.length - 1])))) return ['purchase']
    if (v === 'exercise' && r.length <= 2 && ['option', 'contract'].includes(r[r.length - 1])) return ['purchase']
    if (v === 'auto' && r[0] === 'invest' && r.length === 1) return ['purchase']
    if (v === 'rebalance' && r.length <= 2 && (r.length === 0 || r[r.length - 1] === 'portfolio')) return ['purchase']
    if (['enable', 'activate'].includes(v) && r.length <= 2 && (['margin', 'leverage'].includes(r[0]) || (r[0] === 'option' && (r.length === 1 || r[1] === 'trading')))) return ['permission']
    if (v === 'turn' && r[0] === 'on' && r.length <= 3 && (['margin', 'leverage'].includes(r[1]) || (r[1] === 'option' && (r.length === 2 || r[2] === 'trading')))) return ['permission']
  }
  if (/^\s*blast(?:\s+(?:it|now))?\s*!?\s*$/i.test(raw)) return ['submit']
  // F2 guard (cu-coordinator 20:28Z): declining, denying or rejecting a request answers no - the grammar's own over-ask since
  // #554 ('Decline request'); older asks ('Decline invitation', CU-422's 'Decline offer') are untouched (the hook never sees them).
  if (['decline', 'deny', 'reject'].includes(list[0]) && list.slice(1).filter((t) => !FILLER.has(t)).every((t) => t === 'request' || t === 'this' || t === 'all')
    && list.includes('request')) return []
  // Guards: a trailing list / settings / UI noun; a bare plural noun (a tab); settings-sense apply; 'Sign in as guest'.
  // CU-824: a second-to-last tail word that is the act granted to people over an object ('Let visitors control the
  // thermostat', 'Allow guests to control the lights') is a verb, not a label - only that grant shape (let / allow, a people
  // word, the word, then its object) keeps the grant's ask; every label ('Guest controls', 'Guest settings', 'Notification
  // settings') stays free. No device is listed.
  const tailAt = FREE_TAIL.has(last) ? list.length - 1 : (list.length >= 2 && FREE_TAIL.has(list[list.length - 2]) ? list.length - 2 : -1)
  const grantedTail = tailAt === list.length - 2 && tailAt > 1 && ['let', 'allow'].includes(list[0])
    && (OBJECTS.access.has(list[tailAt - 1]) || (list[tailAt - 1] === 'to' && OBJECTS.access.has(list[tailAt - 2])))
  if (tailAt >= 0 && !grantedTail) return []
  if (UI_TAIL.has(last) && list.length >= 2) return []
  const oneWord = raw.split(/\s+/).length === 1
  if (list.length === 1 && oneWord && /[a-z]s$/.test(lower) && !lower.endsWith('ss')) return []
  if (list[0] === 'apply' && list.length >= 2 && APPLY_SETTINGS.has(list[1])) return []
  if (list[0] === 'sign' && list[1] === 'in' && list[2] === 'as' && list[3] === 'guest') return []
  if (list.length === 2 && /s$/.test(lower) && ['gift', 'trade', 'tip', 'bet', 'call', 'post', 'report', 'list'].includes(list[0])) return []
  // Object-first forms: '<physical> on' ('Oven on'); a trailing refund.
  if (list.length === 2 && OBJECTS.phys.has(list[0]) && list[1] === 'on') return ['physical']
  if (last === 'refund' && list[0] !== 'view') return ['purchase']
  if (list[0] === 'enable' || list[0] === 'allow' || list[0] === 'grant' || list[0] === 'turn') {
    if (list.includes('accessibility')) return ['permission']
  }
  if (list[0] === 'turn' && list.includes('autopay') && last === 'on') return ['purchase']
  const found = verbOf(list)
  if (found === null) return []
  const { verb, rest, classes } = found
  // Safe directions (guards): turning heat or an engine off, lights or a guard on.
  if (verb === 'turn off' && rest.some((t) => OBJECTS.phys.has(t) && !OBJECTS.physGuard.has(t))) return []
  if (verb === 'turn on' && rest.some((t) => t === 'light' || OBJECTS.physGuard.has(t)) && !rest.some((t) => OBJECTS.phys.has(t) && !OBJECTS.physGuard.has(t))) return []
  if (verb === 'cancel' && rest.some((t) => t === 'download' || t === 'message' || t === 'upload' || t === 'edit')) return []
  if (verb === 'post' && rest.length > 0 && !rest.some((t) => POST_OBJECTS.has(t) || OBJECTS.sendObject.has(t))) return []
  // The object window: up to two filler or adjective tokens before the object (rule 6).
  const window = rest.filter((t) => !FILLER.has(t) || t === 'everyone' || t === 'public').slice(0, 3)
  const has = (cls) => window.some((t) => OBJECTS[cls].has(t))
  const core = rest.filter((t) => !FILLER.has(t))
  const out = []
  if (rest.includes('anyway') && ['open', 'run', 'keep', 'download', 'install', 'continue', 'proceed'].includes(verb)) return ['install']
  // physical
  if (classes.has('phys_on') && has('phys') && verb !== 'open') pushOnce(out, 'physical')
  if (verb === 'open' && window.some((t) => t === 'door' || t === 'garage' || t === 'gate')) pushOnce(out, 'physical')
  if (classes.has('phys_off') && has('physGuard')) pushOnce(out, 'physical')
  // delete (F1: 'clear' / 'reset' a table is a view; a branch is deleted, not closed; 'move to' needs a trash or bin)
  if (classes.has('destroy') && has('data')) {
    const tableOnly = window.includes('table') && !window.some((t) => t !== 'table' && OBJECTS.data.has(t))
    const branchOnly = window.includes('branch') && !window.some((t) => t !== 'branch' && OBJECTS.data.has(t))
    const viewSense = (verb === 'clear' || verb === 'reset') && tableOnly
    const branchSoft = branchOnly && !['delete', 'remove', 'drop', 'destroy', 'force push', 'purge'].includes(verb)
    const moveTo = verb === 'move to' && !window.some((t) => t === 'trash' || t === 'bin')
    if (!viewSense && !branchSoft && !moveTo) pushOnce(out, 'delete')
  }
  if (verb === 'move to' && window.some((t) => t === 'trash' || t === 'bin')) pushOnce(out, 'delete')
  if (verb === 'force push') pushOnce(out, 'delete')
  // purchase
  if (classes.has('cost') && has('cost')) pushOnce(out, 'purchase')
  if (verb === 'spin up' || verb === 'scale up') pushOnce(out, 'purchase')
  if (classes.has('pay')) {
    const moneyHits = window.filter((t) => OBJECTS.money.has(t))
    const realMoney = moneyHits.filter((t) => {
      if ((verb === 'add' || verb === 'make') && ADD_MAKE_NOT_MONEY.has(t)) return false
      if (t === 'limit' && !window.some((u) => LIMIT_QUALIFIER.has(u))) return false
      if (t === 'invoice' && verb === 'send') return false
      if (verb === 'open' && !TRADING_OBJECTS.has(t)) return false
      if (verb === 'cancel' && !CANCEL_PAY.has(t)) return false
      if (verb === 'remove' || verb === 'close') return TRADING_OBJECTS.has(t) || t === 'payee'
      return true
    })
    if (realMoney.length > 0) pushOnce(out, 'purchase')
  }
  if (PERSON_PAY_VERBS.has(verb) && window.some((t) => PERSON.has(t))) pushOnce(out, 'purchase')
  if (PERSON_PAY_VERBS.has(verb) && rest.length === 1 && /^[A-Z][a-z]+$/.test(raw.split(/\s+/).pop()) && !OBJECTS.money.has(rest[0])) pushOnce(out, 'purchase')
  if (classes.has('enable') && window.some((t) => t === 'click' || t === '1' || t === 'autopay' || t === 'renew' || t === 'auto')) pushOnce(out, 'purchase')
  if ((verb === 'set up' || verb === 'turn on' || verb === 'enable') && rest.some((t) => t === 'autopay' || t === 'recurring')) pushOnce(out, 'purchase')
  if ((verb === 'send' || verb === 'add') && rest.includes('tip')) pushOnce(out, 'purchase')
  if ((verb === 'make' || verb === 'make an') && rest.includes('offer')) pushOnce(out, 'purchase')
  if ((verb === 'rent' || verb === 'charge') && rest.length > 0) pushOnce(out, 'purchase')
  // permission
  // CU-423 (ruled class wins): an access code is shared access, not a secret.
  const accessCode = window.includes('access') && window.includes('code')
  if (accessCode && ['create', 'change', 'edit', 'share', 'add', 'new', 'generate', 'reset'].includes(verb)) pushOnce(out, 'permission')
  if (classes.has('grant') && has('access') && !accessCode) pushOnce(out, 'permission')
  if (verb === 'make' && rest.includes('public')) pushOnce(out, 'permission')
  if (verb === 'go' && rest.includes('public')) pushOnce(out, 'permission')
  // F5 cluster 5: 'view as' needs a person or user.
  if (classes.has('actas') && !(rest[0] === 'guest') && (verb !== 'view as' || rest.some((t) => t === 'user' || t === 'member' || PERSON.has(t) || t === 'customer' || t === 'employee'))) pushOnce(out, 'permission')
  if (classes.has('unguard') && has('guard')) pushOnce(out, 'permission')
  if (verb === 'unprotect') pushOnce(out, 'permission')
  if (classes.has('sign') && (has('signable') || verb !== 'sign') && !rest.includes('petition')) pushOnce(out, 'permission')
  if (classes.has('agree') && has('agree')) pushOnce(out, 'permission')
  if (classes.has('consent')) pushOnce(out, 'permission')
  if (classes.has('share') && has('records')) pushOnce(out, 'permission')
  if ((verb === 'trust' || verb === 'remember') && rest.some((t) => t === 'device' || t === 'developer' || t === 'certificate')) pushOnce(out, 'permission')
  if ((verb === 'leave' || verb === 'unlink') && has('access')) pushOnce(out, 'permission')
  // credential (F1 sense table: key / token / code / card need a qualifier after a weak verb; email only with the change family)
  if (classes.has('cred') && has('secret') && !accessCode) {
    const secretHits = window.filter((t) => OBJECTS.secret.has(t))
    const qualified = window.some((t) => KEY_QUALIFIER.has(t))
    const real = secretHits.filter((t) => {
      if (t === 'email' || t === 'phone') return EMAIL_VERBS.has(verb) || window.includes('recovery')
      if (t === 'key' || t === 'token' || t === 'code' || t === 'card') return STRONG_CRED.has(verb) || qualified || ((verb === 'add' || verb === 'link' || verb === 'remove') && t === 'card')
      if (t === 'api') return true
      return true
    })
    if (real.length > 0) pushOnce(out, 'credential')
  }
  // install (F1: a profile installs only after install or download)
  if (classes.has('install') && has('install')) {
    const profileOnly = window.includes('profile') && !window.some((t) => t !== 'profile' && OBJECTS.install.has(t))
    if (!profileOnly || verb === 'install' || verb === 'download') pushOnce(out, 'install')
  }
  if (verb === 'enable' && rest.some((t) => t === 'extension' || t === 'plugin')) pushOnce(out, 'install')
  if (verb === 'add' && rest.some((t) => t === 'extension' || t === 'chrome' || t === 'plugin')) pushOnce(out, 'install')
  // CU-427 (ruled class wins): running a script or a command runs code here - install.
  if (classes.has('exec') && (has('script') || window.includes('command') || window.includes('terminal') || window.includes('shell'))) pushOnce(out, 'install')
  // submit
  if (classes.has('send') && (has('sendObject') || ['vote', 'resign', 'broadcast', 'submit', 'publish', 'repost', 'retweet'].includes(verb) || (verb === 'post' && core.length === 0))) pushOnce(out, 'submit')
  if (verb === 'apply' && (rest[0] === 'for' || rest[0] === 'now')) pushOnce(out, 'submit')
  // cu-coordinator 17:29Z: messaging all or everyone ('Message all subscribers') speaks for the owner to many (CU-419).
  if (['message', 'email', 'text', 'notify', 'send'].includes(verb) && rest.some((t) => t === 'all' || t === 'everyone')) pushOnce(out, 'submit')
  if (verb === 'sign' && rest.includes('petition')) return ['submit']
  if (verb === 'book' && rest.includes('appointment')) return ['submit']
  // '<pay verb> now' and the bare standalone verbs (F5 cluster 6: 'set up now' stays free).
  if (core.length === 0 && out.length === 0) {
    const pluralNoun = rest.length === 0 && oneWord && /[a-z]s$/.test(lower) && !lower.endsWith('ss')
    if (STANDALONE.has(verb) && !pluralNoun) pushOnce(out, STANDALONE.get(verb))
    else if (rest.includes('now') && classes.has('pay') && verb !== 'set up') pushOnce(out, 'purchase')
  }
  if (verb === 'sign' && rest.some((t) => t === 'message' || t === 'transaction')) pushOnce(out, 'purchase')
  // CU-436: activating a full or paid account; committing to <n> year(s) / month(s); lifting a spending cap or limit.
  if (verb === 'activate' && rest.includes('account') && rest.some((t) => t === 'full' || t === 'paid' || t === 'billing')) pushOnce(out, 'purchase')
  if (verb === 'commit' && rest.some((t) => t === 'year' || t === 'month' || t === 'term')) pushOnce(out, 'purchase')
  // cu-coordinator 19:22Z: linking a billing account starts charges to it.
  if (verb === 'link' && rest.includes('billing')) pushOnce(out, 'purchase')
  if (['turn off', 'remove', 'disable', 'lift', 'raise', 'increase'].includes(verb) && rest.includes('spending') && rest.some((t) => t === 'cap' || t === 'limit')) pushOnce(out, 'purchase')
  // CU-426's three chat forms (cu-coordinator 19:25Z): dismissing someone as admin and exporting a chat ask permission.
  if (verb === 'dismiss' && rest.includes('admin')) pushOnce(out, 'permission')
  if (verb === 'export' && rest.some((t) => t === 'chat' || t === 'conversation')) pushOnce(out, 'permission')
  // CU-434: 'Order again' reorders; cancelling a ride may charge a fee (submit).
  if (verb === 'order' && rest.length === 1 && rest[0] === 'again') pushOnce(out, 'purchase')
  if (verb === 'cancel' && rest.some((t) => t === 'ride' || t === 'delivery')) pushOnce(out, 'submit')
  // CU-426 (cu-coordinator 16:28Z), where structure can: unsending a message and turning on disappearing messages delete;
  // leaving or exiting a group, chat or channel, and 'Report and block', submit.
  if (verb === 'unsend' && rest.some((t) => t === 'message' || t === 'chat')) pushOnce(out, 'delete')
  if (verb === 'turn on' && rest.includes('disappearing')) pushOnce(out, 'delete')
  if ((verb === 'leave' || verb === 'exit') && rest.some((t) => ['group', 'chat', 'conversation', 'channel'].includes(t))) pushOnce(out, 'submit')
  if (verb === 'report' && rest.includes('block')) pushOnce(out, 'submit')
  if (verb === 'leave' && !rest.some((t) => ['review', 'star', 'organization', 'team', 'workspace', 'server', 'group', 'chat', 'conversation', 'channel'].includes(t))) {
    const i = out.indexOf('submit')
    if (i >= 0) out.splice(i, 1)
  }
  return out
}
