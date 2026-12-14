/**
 * CU-266 (cu-researcher; cu-coordinator: High): one normalisation before every name and value rule. A hostile page or
 * app controls its accessible names and the text it shows, so a zero-width space, a soft hyphen, a fullwidth form or a
 * Cyrillic or Greek look-alike must not hide 'Send', 'Password', a card number or 'Bank account' from consent.
 *
 * normaliseText: NFKC (fullwidth and compatibility forms to their plain ones), every format character and every other
 * default-ignorable code point removed (zero-width space and joiners, word joiner, BOM, soft hyphen, bidi marks,
 * variation selectors, the Hangul fillers; CU-268), any script's decimal digits read as ASCII digits (CU-268), the common Cyrillic and Greek letters
 * that look Latin folded to Latin, whitespace collapsed, and a letter-spaced word closed up ('S e n d' reads 'Send';
 * cu-coordinator's ruling - three or more single letters each one space apart). Case is left to each rule (they already
 * fold it). Only the judged copy is normalised - the action the run posts is never changed. Named limit: a letter-spaced
 * phrase whose words are one space apart too ('P l a c e o r d e r') closes up into one word.
 */

// Cyrillic and Greek letters drawn like Latin ones (lower and upper case), the usual homoglyph set.
const HOMOGLYPHS = new Map(Object.entries({
  а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', і: 'i', ј: 'j', ѕ: 's', ԁ: 'd', һ: 'h', ӏ: 'l', ԛ: 'q', ԝ: 'w',
  А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', Х: 'X', У: 'Y', І: 'I', Ј: 'J', Ѕ: 'S',
  α: 'a', ε: 'e', ο: 'o', ρ: 'p', τ: 't', υ: 'u', ν: 'v', ι: 'i', κ: 'k',
  Α: 'A', Β: 'B', Ε: 'E', Ζ: 'Z', Η: 'H', Ι: 'I', Κ: 'K', Μ: 'M', Ν: 'N', Ο: 'O', Ρ: 'P', Τ: 'T', Υ: 'Y', Χ: 'X',
}))
const HOMOGLYPH_RE = new RegExp(`[${[...HOMOGLYPHS.keys()].join('')}]`, 'gu')

// CU-268: every default-ignorable code point (variation selectors, U+034F combining grapheme joiner, the Hangul fillers)
// besides the format characters - none draws a glyph a person reads.
const INVISIBLE_RE = /[\p{Cf}\p{Default_Ignorable_Code_Point}]/gu

// CU-268: a decimal digit of any script (Arabic-Indic, Devanagari, Bengali...) read as its ASCII digit, so a card number
// written in another script's digits meets the value rules. A script's digits are runs of ten from its zero; NFKC has
// already folded the fullwidth and mathematical ones.
const DIGIT_RE = /\p{Nd}/gu
const isDigit = (cp) => /\p{Nd}/u.test(String.fromCodePoint(cp))
function asciiDigit(ch) {
  const cp = ch.codePointAt(0)
  if (cp >= 0x30 && cp <= 0x39) return ch
  let zero = cp
  for (let i = 0; i < 64 && isDigit(zero - 1); i += 1) zero -= 1
  return String((cp - zero) % 10)
}

// Three or more single letters, each one space from the next, standing alone (CU-266: 'S e n d').
const LETTER_SPACED_RE = /(?<![\p{L}\p{N}])\p{L}(?: \p{L}){2,}(?![\p{L}\p{N}])/gu

export function normaliseText(value) {
  if (typeof value !== 'string') return value
  return value.normalize('NFKC').replace(INVISIBLE_RE, '').replace(DIGIT_RE, asciiDigit).replace(HOMOGLYPH_RE, (ch) => HOMOGLYPHS.get(ch)).replace(/[^\S\r\n]+/g, ' ')
    .replace(LETTER_SPACED_RE, (run) => run.replaceAll(' ', ''))
}

/**
 * CU-268: whether a name has one word mixing Latin letters with another script's letters, as a disguise outside the
 * fold table would (an Armenian or Cherokee look-alike in 'Delete'). Read before the look-alike fold (NFKC and the
 * invisible characters only), so a word wholly in one script stays one script ('Отправить' would fold into a mix); a
 * name whose words are each in one script ('Save 保存') does not count either. Combining marks belong to their letter.
 * Han, Hiragana, Katakana, Hangul, Thai, Lao, Khmer and Myanmar letters, and letters of no script (Common, as the kana
 * length mark ー), never count as the other side: they look like no Latin letter, and those UIs mix them with Latin
 * inside one word all the time ('iCloud云盘', 'Googleで検索'; cu-developer-one).
 * Named limit: a CJK glyph used as a look-alike (口 for O) is not asked - visibly different. normaliseTarget records it as
 * mixedScriptName; the policies ask on it.
 */
const UNLIKE_LATIN_RE = /[\p{Script=Common}\p{Script=Inherited}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u

export function mixedScriptWord(value) {
  if (typeof value !== 'string' || value === '') return false
  for (const [word] of value.matchAll(/[\p{L}\p{M}]+/gu)) {
    const letters = [...word].filter((ch) => /\p{L}/u.test(ch))
    if (letters.some((ch) => /\p{Script=Latin}/u.test(ch)) && letters.some((ch) => !/\p{Script=Latin}/u.test(ch) && !UNLIKE_LATIN_RE.test(ch))) return true
  }
  return false
}

/**
 * CU-667 (table r1a, TABLE OK 1745Z; the policy owner's concur (1) - (6)): rule R1. A word is a run of letters and combining
 * marks of the judged, folded text, read before normaliseName drops periods - a space, hyphen, digit, period or other
 * punctuation ends it. A word holding a Cyrillic letter (by Unicode script, never a letter list) and an ASCII letter after
 * the fold is a Cyrillic word: namesWord's ASCII entries and the grammar's tokens read no English inside it ('Браузер'
 * folds to a Latin 'pay' between б and з, and no longer reads 'pay'). A word that mixed Latin with another script as sent
 * keeps main's reading on every reader (concur (3), per word), so normaliseForPolicy records those words, read before the
 * fold, as mixedWords - once: a second pass (the desktop route, a probe) keeps the first record and never reads mixing on
 * folded text (concur (5)).
 */
const WORD_RE = /[\p{L}\p{M}]+/gu
const CYRILLIC_LETTER_RE = /(?=\p{Script=Cyrillic})\p{L}/u

/** The folded forms of the words of `value` that mix Latin with another script as sent (letter-spaced words closed up). */
export function mixedWordsOf(value) {
  if (typeof value !== 'string' || value === '') return []
  const sent = value.normalize('NFKC').replace(INVISIBLE_RE, '').replace(/[^\S\r\n]+/g, ' ').replace(LETTER_SPACED_RE, (run) => run.replaceAll(' ', ''))
  return [...sent.matchAll(WORD_RE)].map(([word]) => word).filter((word) => mixedScriptWord(word)).map(normaliseText)
}

// The mixed words of the judgement in progress (lower case), or null outside any judgement (main's reading).
let judgementMixed = null

/** Run `fn` as one judgement over the recorded mixed words; reentrant, so a probe's nested judgement restores the outer one. */
export function withMixedWords(list, fn) {
  const saved = judgementMixed
  judgementMixed = Array.isArray(list) ? new Set(list.map((word) => String(word).toLowerCase())) : null
  try {
    return fn()
  } finally {
    judgementMixed = saved
  }
}

/** `text` with the ASCII letters of every R1 word removed (the word keeps its Cyrillic letters); unchanged outside a judgement. */
export function r1Mask(text) {
  if (judgementMixed === null || typeof text !== 'string') return text
  return text.replace(WORD_RE, (word) => (CYRILLIC_LETTER_RE.test(word) && /[A-Za-z]/.test(word) && !judgementMixed.has(word.toLowerCase()) ? word.replace(/[A-Za-z]/g, '') : word))
}

// The string fields of a target that a rule reads by name.
const TARGET_FIELDS = ['name', 'description', 'roleDescription', 'title', 'label', 'placeholder', 'caption', 'captionName', 'filename', 'url', 'autocomplete']

export function normaliseTarget(target, fold = normaliseText) {
  if (!target || typeof target !== 'object') return target
  const out = { ...target }
  if (typeof target.name === 'string' && mixedScriptWord(target.name.normalize('NFKC').replace(INVISIBLE_RE, ''))) out.mixedScriptName = true
  for (const field of TARGET_FIELDS) if (typeof out[field] === 'string') out[field] = fold(out[field])
  if (out.defaultButton && typeof out.defaultButton === 'object') out.defaultButton = { ...out.defaultButton, name: fold(out.defaultButton.name) }
  if (Array.isArray(out.labels)) out.labels = out.labels.map((label) => fold(label))
  return out
}

function normaliseBound(bound, fold) {
  if (!bound || typeof bound !== 'object') return bound
  if (Array.isArray(bound.items)) return { ...bound, items: bound.items.map((item) => normaliseTarget(item, fold)) }
  return normaliseTarget(bound, fold)
}

/** The judged copies of an action and its context: names, labels, captions, dialog text and typed text normalised. */
export function normaliseForPolicy(action, context = {}) {
  // CU-667: every string normalised here lends its mixed words to the record, unless an earlier pass recorded them.
  const record = !Array.isArray(context?.mixedWords)
  const mixed = new Set()
  const fold = (value) => {
    if (record) for (const word of mixedWordsOf(value)) mixed.add(word)
    return normaliseText(value)
  }
  const target = (one) => normaliseTarget(one, fold)
  const judgedAction = action && typeof action.text === 'string' ? { ...action, text: fold(action.text) } : action
  const judged = { ...context }
  for (const key of ['target', 'dropTarget']) if (judged[key]) judged[key] = target(judged[key])
  if (judged.boundMenuItem) judged.boundMenuItem = normaliseBound(judged.boundMenuItem, fold)
  if (judged.dialog && typeof judged.dialog === 'object') judged.dialog = { ...judged.dialog, message: fold(judged.dialog.message) }
  if (typeof judged.dragText === 'string') judged.dragText = fold(judged.dragText)
  // CU-267: what this run typed into the field before, and what this action types.
  if (judged.typed && typeof judged.typed === 'object') judged.typed = { before: fold(String(judged.typed.before ?? '')), next: fold(String(judged.typed.next ?? '')), ...(judged.typed.afterUnreadPaste === true ? { afterUnreadPaste: true } : {}) }
  // CU-340: the other boxes' texts a split value is judged across, normalised the same way.
  if (judged.typedSplit && typeof judged.typedSplit === 'object') judged.typedSplit = { parts: (Array.isArray(judged.typedSplit.parts) ? judged.typedSplit.parts : []).map((t) => fold(String(t ?? ''))), before: fold(String(judged.typedSplit.before ?? '')), next: fold(String(judged.typedSplit.next ?? '')) }
  if (judged.paste && typeof judged.paste.text === 'string') judged.paste = { ...judged.paste, text: fold(judged.paste.text) }
  // The copied-from field lends its name class to the paste (CU-183): its descriptor's name and caption are names too.
  if (judged.paste && judged.paste.source !== undefined && judged.paste.source !== null) {
    judged.paste = { ...judged.paste, source: Array.isArray(judged.paste.source) ? judged.paste.source.map(target) : target(judged.paste.source) }
  }
  if (record) judged.mixedWords = [...mixed]
  return { action: judgedAction, context: judged }
}
