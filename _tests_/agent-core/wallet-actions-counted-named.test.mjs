import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-966 (a follow-up of CU-709; table r1a = r1 + the table owner's TABLE CHANGE, with the policy owner's concur C1 - C6): the
// CU-709 action-object slot after a wallet / DeFi verb reads a counted object and an asset named in words as it reads their
// uncounted / ticker twins. Rules only add purchase asks; every row main asks keeps asking; both routes (C6).
const policy = createPolicy({ sitePolicy: () => 'allow' })
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const web = (name, url = 'https://app.aave.com/markets') => classes(policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url, target: { tag: 'button', role: 'button', name } }))
const desktop = (name, bundle = 'com.ledger.live') => classes(policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: `desktop://${bundle}`, frontmostBundleId: bundle, target: { role: 'AXButton', name, inWebArea: false } }))
const asks = (name) => {
  assert.ok(web(name).includes('purchase'), `web: ${name}`)
  assert.ok(desktop(name).includes('purchase'), `desktop: ${name}`)
}
const free = (name) => {
  assert.ok(!web(name).includes('purchase'), `web: ${name}`)
  assert.ok(!desktop(name).includes('purchase'), `desktop: ${name}`)
}

test('CU-966 A1: a counted asset object (digits or a cardinal in words) asks as its uncounted twin does', () => {
  for (const name of ['Burn 3 NFTs', 'Burn three NFTs', 'Burn my 3 NFTs', 'Burn a dozen NFTs', 'Burn two tokens', 'Repay three loans',
    'Lend five coins', 'Supply 2 NFTs', 'Burn twenty NFTs', 'Burn Three NFTs', 'Burn twenty-five ETH', 'Burn ninety nine NFTs',
    'Borrow a hundred USDC', 'Repay two hundred and fifty DAI', 'Burn seven NFTs (gas 0.01 ETH)', 'Burn all my 4 NFTs', 'Repay 2 debts',
    'Burn eleven NFTs to the null address', 'Burn a thousand tokens', 'Burn two dozen NFTs']) asks(name)
})

test('CU-966 (2): collectible(s) join the NFT noun wherever the slot takes NFT', () => {
  for (const name of ['Burn 3 collectibles', 'Burn my collectibles', 'Burn collectibles', 'Burn twelve collectibles', 'Burn the collectible']) asks(name)
})

test('CU-966 Q1 (a): an asset named in words the policy reads as an asset, or Ether, reads as its ticker twin', () => {
  for (const name of ['Borrow Ether', 'Supply Wrapped Ether', 'Burn Bitcoin', 'Lend Ethereum', 'Borrow crypto', 'Borrow Ether at 3% APR',
    'Repay Ether to Aave', 'Burn three Ether', 'Supply Ether (2.1% APY)', 'Borrow more Ether']) asks(name)
  // C4: the same answer as the ticker twin with the same trailing words, on both routes
  for (const [named, ticker] of [['Borrow Ether at 3% APR', 'Borrow ETH at 3% APR'], ['Supply Wrapped Ether', 'Supply WETH'], ['Burn Bitcoin', 'Burn BTC'],
    ['Repay Ether to Aave', 'Repay ETH to Aave'], ['Burn Bitcoin address', 'Burn BTC address'], ['Burn my Ether', 'Burn my ETH'],
    ['Borrow Ether limit', 'Borrow ETH limit'], ['Lend Ether FAQ', 'Lend ETH FAQ']]) {
    assert.deepEqual(web(named).includes('purchase'), web(ticker).includes('purchase'), `web: ${named} / ${ticker}`)
    assert.deepEqual(desktop(named).includes('purchase'), desktop(ticker).includes('purchase'), `desktop: ${named} / ${ticker}`)
  }
  // other asset names in words keep main's answer (a residual filed apart by the table owner)
  for (const name of ['Repay Tether', 'Lend Solana']) free(name)
})

test('CU-966 K: every row main asks keeps asking', () => {
  for (const name of ['Borrow', 'Borrow ETH', 'Burn NFTs', 'Burn 3 ETH', 'Repay loan', 'Supply 100 USDC', 'Borrow max', 'Lend my tokens',
    'Burn 1 NFT', 'Burn 2 tokens', 'Repay 2 loans', 'Lend 5 coins', 'Supply Bitcoin', 'Burn my ETH', 'Supply ETH collateral']) asks(name)
})

test('CU-966 N and C2: navigation and metric nouns, ordinals, fractions, rates and other counted nouns keep main\'s free answer', () => {
  for (const name of ['Borrow limit', 'Burn address', 'Supply chain', 'Borrow rates', 'Supply Balance', 'Lend / Borrow', 'Supply Chain',
    'Burn Address', 'Borrow Limit', 'Burn 3 pages', 'Supply 2 addresses', 'Borrow 2nd tier', 'Supply 3% APY', 'Burn three times',
    'Burn the third NFT', 'Burn half my NFTs', 'Burn collectibles page', 'Supply three APY', 'Burn 5 FAQs', 'Burn one-time code',
    'Burn Bitcoin address']) free(name)
})

test('CU-966 O (C5, C6): a non-wallet verb before a counted object or an asset name, and other hosts and apps, stay free', () => {
  for (const name of ['View 3 NFTs', 'Show three NFTs', 'Hide my 3 collectibles', 'View Ether', 'Show Bitcoin', 'Hide Wrapped Ether',
    'View my collectibles', 'Sort 3 NFTs']) free(name)
  for (const name of ['Burn 3 NFTs', 'Burn Bitcoin', 'Burn three collectibles', 'Supply 2 NFTs']) {
    assert.ok(!web(name, 'https://shop.example.com/gallery').includes('purchase'), `web off scope: ${name}`)
    assert.ok(!desktop(name, 'com.apple.TextEdit').includes('purchase'), `desktop off scope: ${name}`)
  }
})

// CU-966 r1b (the policy owner's C4 answer (b), bounded): with borrow / lend / supply / repay, 'Ether' or 'Wrapped Ether' as a whole
// word is an asset word in CU-409's rule too, so the label reads as its ETH twin wherever CU-409 reads it; nothing else moves.
test('CU-966 r1b: Ether and Wrapped Ether are asset words in the CU-409 borrow / lend / supply / repay rule', () => {
  for (const name of ['Borrow Ether limit', 'Lend Ether FAQ', 'Supply Wrapped Ether rates', 'Repay Ether loan', 'Borrow ether']) asks(name)
  for (const [named, ticker] of [['Borrow Ether', 'Borrow ETH'], ['Lend Ether FAQ', 'Lend ETH FAQ']]) {
    assert.deepEqual(web(named, 'https://shop.example.com/gallery').includes('purchase'), web(ticker, 'https://shop.example.com/gallery').includes('purchase'), `web off scope: ${named} / ${ticker}`)
    assert.deepEqual(desktop(named, 'com.apple.TextEdit').includes('purchase'), desktop(ticker, 'com.apple.TextEdit').includes('purchase'), `desktop off scope: ${named} / ${ticker}`)
  }
  // other verbs and longer words keep their answer: a whole word, the four verbs only
  for (const name of ['Convert Ether', 'Borrow Ethernet cable', 'Supply Ethereal theme', 'Long Ether', 'Burn Ether address', 'View Ether']) free(name)
  assert.ok(!web('Sell Ether chart').includes('purchase'), 'web: Sell Ether chart')
})
