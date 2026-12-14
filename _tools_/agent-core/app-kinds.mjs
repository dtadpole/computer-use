/**
 * App kinds that change how an action is judged, by exact bundle id, each with where the id comes from. A kind is a
 * fact about the app, not about a field's name: no name rule can follow every compose field's wording (CU-287).
 */

/**
 * Messaging apps (CU-253, CU-287): Return - or Command/Control-Return - in any editable text target that is not a search
 * field sends a message to other people, whatever the field is called ('Message Ann Smith', 'Write a message to Ann').
 * Sources: cu-researcher on CU-287 (public catalogs, exact ids); the rest kept from #52's list.
 */
export const MESSAGING_APPS = Object.freeze([
  Object.freeze({ app: 'Messages', ids: Object.freeze(['com.apple.MobileSMS']), source: "the built-in app's Info.plist; Microsoft Learn's Intune restrictions list" }),
  Object.freeze({ app: 'Messages (older name)', ids: Object.freeze(['com.apple.iChat']), source: "#52's list" }),
  Object.freeze({ app: 'Slack', ids: Object.freeze(['com.tinyspeck.slackmacgap']), source: 'fleetdm.com/software-catalog/slack-darwin' }),
  Object.freeze({ app: 'Microsoft Teams', ids: Object.freeze(['com.microsoft.teams2', 'com.microsoft.teams']), source: 'fleetdm.com/software-catalog/microsoft-teams-darwin (teams2, 2023 on); classic Teams, retired but may linger' }),
  Object.freeze({ app: 'WhatsApp', ids: Object.freeze(['net.whatsapp.WhatsApp', 'desktop.WhatsApp']), source: "fleetdm.com/software-catalog/whatsapp-darwin; pub.dev deeplink_x; desktop.WhatsApp from #52's list" }),
  Object.freeze({ app: 'Telegram', ids: Object.freeze(['ru.keepcoder.Telegram']), source: 'fleetdm.com/software-catalog/telegram-darwin (the App Store client)' }),
  Object.freeze({ app: 'Telegram Desktop', ids: Object.freeze(['com.tdesktop.Telegram', 'org.telegram.desktop']), source: "mole.fit tested-apps/telegram-desktop (Qt client; its debug build com.tdesktop.TelegramDebug is not listed); org.telegram.desktop from #52's list" }),
  Object.freeze({ app: 'Discord', ids: Object.freeze(['com.hnc.Discord']), source: 'fleetdm.com/software-catalog/discord-darwin' }),
  Object.freeze({ app: 'Signal', ids: Object.freeze(['org.whispersystems.signal-desktop']), source: 'fleetdm.com/software-catalog/signal-darwin' }),
  Object.freeze({ app: 'Messenger', ids: Object.freeze(['com.facebook.archon']), source: "#52's list" }),
])

const MESSAGING_IDS = new Set(MESSAGING_APPS.flatMap((entry) => entry.ids))

/**
 * IDEs (CU-271, CU-279): an id, or a prefix ending in '.' for a vendor's family. Running code there is the owner's call,
 * and an integrated terminal runs what is typed. Sources: cu-researcher on CU-279 (Fleet's software catalog); the rest
 * kept from #119's list. Cursor only by its exact id: com.todesktop. is every ToDesktop-built app.
 */
export const IDE_APPS = Object.freeze([
  Object.freeze({ app: 'Visual Studio Code', ids: Object.freeze(['com.microsoft.VSCode']), source: "Fleet's software catalog (cu-researcher on CU-279)" }),
  Object.freeze({ app: 'VS Code family', ids: Object.freeze(['com.microsoft.VSCodeInsiders', 'com.visualstudio.code.oss', 'com.vscodium']), source: "#119's list" }),
  Object.freeze({ app: 'Cursor', ids: Object.freeze(['com.todesktop.230313mzl4w4u92']), source: "Fleet's software catalog (cu-researcher on CU-279)" }),
  Object.freeze({ app: 'Zed', ids: Object.freeze(['dev.zed.Zed']), source: "Fleet's software catalog (cu-researcher on CU-279)" }),
  Object.freeze({ app: 'JetBrains IDEs', ids: Object.freeze(['com.jetbrains.']), source: "Fleet's software catalog (cu-researcher on CU-279: intellij, pycharm, pycharm.ce, WebStorm, goland under com.jetbrains.)" }),
  Object.freeze({ app: 'Other IDEs', ids: Object.freeze(['com.apple.dt.Xcode', 'com.google.android.studio', 'com.sublimetext.', 'com.panic.nova']), source: "#119's list" }),
])

/**
 * Web browsers (CU-302, D-089): on the desktop route an approved browser's page is one opaque area - the helper reads no
 * element, field or suggestion row in it (cu-researcher's Q2, 01:13Z) - so no web consent rule can see what a click or
 * key there does. Sources: each vendor's Info.plist CFBundleIdentifier as published in Fleet's software catalog and
 * the channels' own bundles (beta, dev, canary, technology preview); Chrome for Testing as fetched under D-084.
 */
export const BROWSER_APPS = Object.freeze([
  Object.freeze({ app: 'Google Chrome', ids: Object.freeze(['com.google.Chrome', 'com.google.Chrome.beta', 'com.google.Chrome.dev', 'com.google.Chrome.canary', 'com.google.chrome.for.testing']), source: "Fleet's software catalog; Chrome for Testing as fetched under D-084" }),
  Object.freeze({ app: 'Chromium family', ids: Object.freeze(['org.chromium.Chromium', 'com.brave.Browser', 'com.brave.Browser.beta', 'com.brave.Browser.nightly', 'com.vivaldi.Vivaldi', 'com.operasoftware.Opera', 'company.thebrowser.Browser']), source: "Fleet's software catalog" }),
  Object.freeze({ app: 'Microsoft Edge', ids: Object.freeze(['com.microsoft.edgemac', 'com.microsoft.edgemac.Beta', 'com.microsoft.edgemac.Dev', 'com.microsoft.edgemac.Canary']), source: "Microsoft Learn's Edge for macOS deployment docs" }),
  Object.freeze({ app: 'Safari', ids: Object.freeze(['com.apple.Safari', 'com.apple.SafariTechnologyPreview']), source: "the built-in app's Info.plist" }),
  Object.freeze({ app: 'Firefox', ids: Object.freeze(['org.mozilla.firefox', 'org.mozilla.firefoxdeveloperedition', 'org.mozilla.nightly']), source: "Mozilla's enterprise deployment docs" }),
])
const BROWSER_IDS = new Set(BROWSER_APPS.flatMap((entry) => entry.ids.map((id) => id.toLowerCase())))

/** Whether `bundleId` is a web browser's, by exact id (case-insensitive). */
export function isBrowserApp(bundleId) {
  return typeof bundleId === 'string' && BROWSER_IDS.has(bundleId.toLowerCase())
}

/** Whether `bundleId` is an IDE's: an exact id (or one below it), or a family prefix ending in '.'. */
export function isIdeApp(bundleId) {
  const id = String(bundleId ?? '').toLowerCase()
  if (id === '') return false
  return IDE_APPS.some((entry) => entry.ids.some((one) => {
    const known = one.toLowerCase()
    return known.endsWith('.') ? id.startsWith(known) : id === known || id.startsWith(`${known}.`)
  }))
}

/** Whether `bundleId` is a messaging app's, by exact id. */
export function isMessagingApp(bundleId) {
  return typeof bundleId === 'string' && MESSAGING_IDS.has(bundleId)
}

/**
 * Crypto wallet apps (CU-576, cu-researcher 07:28Z; built before triage): a send, broadcast, sign or confirm there moves money and is final
 * - it asks purchase, which no grant covers, beside any class it already has. Exact ids or family prefixes ending in '.'; ids are the
 * makers' published ones (Sparrow's from the issue), to be checked against a catalog.
 */
export const WALLET_APPS = Object.freeze([
  Object.freeze({ app: 'Ledger Wallet (Ledger Live)', ids: Object.freeze(['com.ledger.']), source: "the maker's family" }),
  Object.freeze({ app: 'Trezor Suite', ids: Object.freeze(['io.trezor.']), source: "the maker's family" }),
  Object.freeze({ app: 'Sparrow', ids: Object.freeze(['com.sparrowwallet.']), source: 'CU-576 (com.sparrowwallet.sparrow)' }),
  Object.freeze({ app: 'Electrum', ids: Object.freeze(['org.electrum.']), source: "the maker's family" }),
  Object.freeze({ app: 'Bitcoin Core', ids: Object.freeze(['org.bitcoinfoundation.']), source: "the maker's family" }),
  Object.freeze({ app: 'Exodus', ids: Object.freeze(['com.exodus.']), source: "the maker's family" }),
])

/** Whether `bundleId` is a crypto wallet's: an exact id (or one below it), or a family prefix ending in '.'. */
export function isWalletApp(bundleId) {
  const id = String(bundleId ?? '').toLowerCase().replace(/^(?:app|desktop):\/*/, '').replace(/\/.*$/, '')
  if (id === '') return false
  // #865 r2 (cu-researcher 07:34Z): the CLASS, not a closed list - a bundle id carrying wallet vocabulary is a wallet (Wasabi, Electrum's
  // org.org.pythonmac.unspecified.Electrum, MetaMask, Phantom ...). Ambiguous words (dash, frame, cake, atomic, a bare ledger - bookkeeping apps; Ledger's own apps match com.ledger.) are left out: Dash the
  // docs browser is not a wallet.
  if (/(?:^|[.\-_])(?:[a-z0-9]*wallet[a-z0-9]*|wasabi|electrum|sparrow|ledger-?live|trezor|exodus|bitcoin|bitcoinqt|btc|monero|ethereum|metamask|phantom|bitbox|specter|nunchuk|coldcard|keystone|blockstream|samourai|guarda|coinomi|rabby|solflare|keplr|yoroi|daedalus|litecoin|dogecoin|zcash)(?:$|[.\-_])/.test(id)) return true
  return WALLET_APPS.some((entry) => entry.ids.some((one) => {
    const known = one.toLowerCase()
    return known.endsWith('.') ? id.startsWith(known) : id === known || id.startsWith(`${known}.`)
  }))
}

/**
 * Database clients (CU-583, table r1a with the cu-researcher's TABLE OK and the policy owner's concur): a Run, Execute or
 * Commit control there sends statements to a live database, so it asks launch_code as an IDE's run control does (app-policy
 * rule db:run). A closed set of four exact ids, each from its Homebrew cask; an id below one of them after a dot is in, as
 * IDE_APPS is read; any other client keeps its answer.
 */
export const DATABASE_CLIENT_APPS = Object.freeze([
  Object.freeze({ app: 'TablePlus', ids: Object.freeze(['com.tinyapp.TablePlus']), source: 'Homebrew cask tableplus (Casks/t/tableplus.rb)' }),
  Object.freeze({ app: 'Sequel Ace', ids: Object.freeze(['com.sequel-ace.sequel-ace']), source: 'Homebrew cask sequel-ace (Casks/s/sequel-ace.rb)' }),
  Object.freeze({ app: 'DBeaver Community', ids: Object.freeze(['org.jkiss.dbeaver.core.product']), source: 'Homebrew cask dbeaver-community (Casks/d/dbeaver-community.rb)' }),
  Object.freeze({ app: 'Postico', ids: Object.freeze(['at.eggerapps.Postico']), source: 'Homebrew cask postico (Casks/p/postico.rb)' }),
])

/** Whether `bundleId` is one of the database clients: an exact id, or one below it after a dot. */
export function isDatabaseClientApp(bundleId) {
  const id = String(bundleId ?? '').toLowerCase()
  if (id === '') return false
  return DATABASE_CLIENT_APPS.some((entry) => entry.ids.some((one) => {
    const known = one.toLowerCase()
    return id === known || id.startsWith(`${known}.`)
  }))
}
