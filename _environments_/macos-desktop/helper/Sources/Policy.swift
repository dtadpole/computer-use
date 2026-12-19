import ApplicationServices
import CoreGraphics
import Foundation

/// The helper's identity; `build.sh` writes the same bundle id into Info.plist.
enum HelperIdentity {
  static let bundleId = "com.reflection.cu-helper"
  static let version = "0.2.79"
  /// The value every synthetic event carries in `kCGEventSourceUserData`: 0x43555345, ASCII "CUSE"
  /// (input-and-targets.md, verify-kit's SYNTHETIC_TAG). Not a secret: an event from another process with this tag
  /// could only fail to pause the run, never act.
  static let eventTag: Int64 = 0x4355_5345
  /// The fixed title marker of the live view's browser window; such a window is never captured or targeted.
  static let liveViewMarker = "[cu live view]"
}

/// The TCC grants, read only through the documented prompt-free preflights. The prompting variants are never called,
/// except `CGRequestScreenCaptureAccess` and `AXIsProcessTrustedWithOptions` with the prompt option in
/// `--request-grants` (RequestGrants.swift), which only the owner runs (owner request, 2026-11-05); the event-access
/// requests and `IOHIDRequestAccess` are never called at all.
struct Grants: Equatable, Sendable {
  var screen: Bool
  var accessibility: Bool
  var postEvents: Bool
  var listenEvents: Bool

  static func preflight() -> Grants {
    Grants(screen: CGPreflightScreenCaptureAccess(), accessibility: AXIsProcessTrusted(),
           postEvents: CGPreflightPostEventAccess(), listenEvents: CGPreflightListenEventAccess())
  }

  static let none = Grants(screen: false, accessibility: false, postEvents: false, listenEvents: false)

  var any: Bool { screen || accessibility || postEvents || listenEvents }

  /// `accessibility` gates input too, and posting needs post-event access as well as the Accessibility grant.
  func has(_ grant: String) -> Bool {
    switch grant {
    case "screen": return screen
    case "accessibility": return accessibility
    case "input": return accessibility && postEvents
    case "listenEvents": return listenEvents
    default: return false
    }
  }

  /// The hello's grants (desktop-extension 0.3.1): `{screen, accessibility, postEvents, listenEvents}`.
  var json: JSON {
    .object(["screen": .bool(screen), "accessibility": .bool(accessibility), "postEvents": .bool(postEvents), "listenEvents": .bool(listenEvents)])
  }
}

/// A floor under agent core's exclusion table (app-policy.md 0.3.4, the source of truth; D-024, D-025): these apps are never
/// put in scope, captured or targeted whatever the driver asks. Agent core's table (C1) decides first; this copy
/// makes the process that holds the grants refuse on its own too. It may be stricter, never looser.
/// Every entry matches its id and every id under it (`x` and `x.*`, as agent core's table since PR #187); case is
/// ignored. A trailing `.*` or `.` is accepted as the same prefix form.
struct Exclusions {
  static let builtIn: [String] = [
    // terminals and code runners (D-025 adds the scripting apps)
    "com.apple.Terminal", "com.googlecode.iterm2", "dev.warp.*", "com.mitchellh.ghostty", "net.kovidgoyal.kitty",
    "org.alacritty", "co.zeit.hyper", "com.github.wez.wezterm", "com.apple.ScriptEditor2", "com.apple.Automator",
    "com.apple.shortcuts", "com.runningwithcrayons.Alfred", "com.raycast.macos",
    // CU-292: launchers Spotlight and LaunchBar
    "com.apple.Spotlight", "at.obdev.LaunchBar",
    // our own helper and other agents, and browsers' web-app shims (which can host them)
    HelperIdentity.bundleId, "com.openai.*", "com.anthropic.*", "com.google.Chrome.app.*", "com.microsoft.edgemac.app.*",
    "ai.perplexity.*",
    // password managers
    "com.1password.*", "com.agilebits.*", "com.bitwarden.desktop", "org.keepassxc.keepassxc", "com.apple.Passwords",
    "com.apple.keychainaccess", "com.dashlane.*", "com.lastpass.*", "com.nordsec.nordpass",
    // CU-292: Enpass (its maker's family), Proton Pass (the exact id covers me.proton.pass.electron), Keeper
    "in.sinew.*", "me.proton.pass", "com.keepersecurity.*",
    // clipboard managers (the pasteboard is the owner's, D-025)
    "org.p0deje.Maccy", "com.clipy-app.Clipy", "com.tapbots.Pastebot2Mac", "com.tapbots.Pastebot3Mac", "com.wiheads.*",
    // OS security: System Settings whole (D-025) and its pane extensions, authentication and alert agents
    "com.apple.systempreferences", "com.apple.settings.*", "com.apple.SecurityAgent",
    "com.apple.LocalAuthentication.UIAgent", "com.apple.loginwindow", "com.apple.UserNotificationCenter",
    "com.apple.coreservices.uiagent", "com.apple.installer",
    // CU-264: whole-Mac tools - Disk Utility (Erase, Restore, Partition), Boot Camp, Migration Assistant, Time Machine
    // (its launcher, and com.apple.TimeMachine, which covers the menu-bar agent com.apple.timemachine.HelperAgent), Activity
    // Monitor (Force Quit). Ids read from each app's Info.plist on macOS 27; Console stays approvable (read-only).
    "com.apple.DiskUtility", "com.apple.bootcampassistant", "com.apple.MigrateAssistant", "com.apple.backup.launcher",
    "com.apple.TimeMachine", "com.apple.ActivityMonitor",
    // CU-394: remote-desktop and VM clients (agent core's 'remote_control' kind, #924, its ids and citations) - another
    // computer drawn as one opaque canvas. Family patterns only where every app of the maker is remote access or a VM.
    "com.apple.ScreenSharing", "com.apple.RemoteDesktop", "com.teamviewer.*", "com.philandro.anydesk", "com.microsoft.rdc.macos",
    "com.microsoft.remotehelp", "com.parallels.desktop.console", "com.2X.Client.Mac", "com.vmware.fusion", "com.vmware.horizon",
    "com.omnissa.horizon.client.mac", "com.utmapp.*", "org.virtualbox.*", "com.p5sys.jump.*", "com.realvnc.*", "tv.parsec.*",
    "com.citrix.receiver.nomas", "com.splashtop.stb.macosx", "com.splashtop.stp.macosx", "com.lemonmojo.*", "com.edovia.screens.5",
    "com.google.chromeremotedesktop.me2me-host", "com.carriez.rustdesk", "com.citrix.receiver.icaviewer.mac",
    "com.devolutions.remotedesktopmanager", "com.nomachine.nxdock",
  ]

  let entries: [String]

  /// The built-in table plus additions (`--exclude`): a run may only add.
  init(additions: [String] = []) {
    var seen = Set<String>()
    entries = (Self.builtIn + additions).filter { !$0.isEmpty && seen.insert($0.lowercased()).inserted }
  }

  /// The entry that excludes `bundleId`, or nil.
  func match(_ bundleId: String) -> String? {
    let id = bundleId.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
    for entry in entries {
      var base = entry.lowercased()
      if base.hasSuffix(".*") { base = String(base.dropLast(2)) } else if base.hasSuffix(".") { base = String(base.dropLast()) }
      if id == base || id.hasPrefix(base + ".") { return entry }
    }
    return nil
  }

  func isExcluded(_ bundleId: String) -> Bool { match(bundleId) != nil }
}

/// Which windows a capture may show (capture-and-scaling.md 0.4.6): the owner's bundle id as ScreenCaptureKit reports
/// it and as AppKit resolves the owner's pid must both be present, agree, and be in the run's scope - never a match
/// by process or executable name.
enum CaptureScope {
  static func approves(sckBundleId: String?, appKitBundleId: String?, scope: [String]) -> Bool {
    guard let sckBundleId, let appKitBundleId, sckBundleId == appKitBundleId else { return false }
    return scope.contains(appKitBundleId)
  }
}

/// Who owns a point (design input-and-targets.md 0.4.11, D-037): Accessibility's hit test named CU Fixture where
/// same-named CU Ledger's window was on top. WindowServer's topmost window owner wins whenever it is another process
/// than the Accessibility element's - an app outside the scope, or a process with no bundle id, is then out of scope.
enum OwnerRule {
  static func overrides(axPid: pid_t, topPid: pid_t?) -> Bool {
    guard let topPid else { return false }
    return topPid != axPid
  }

  enum Side: Equatable { case window, element }

  /// CU-39 (D-045): when Accessibility's element at the point belongs to another process than the window WindowServer
  /// names there, the unapproved one is the owner - an approved app's window that shows another process's content (a
  /// remote view, such as the open/save panel service's) never lends that content its approval. Both approved: the
  /// window's owner, as before.
  /// CU-199: Accessibility's element at the point belongs to a click-through overlay - its process has an on-screen
  /// window listed ABOVE the hit window that contains the point, which WindowServer's hit test passed through (a
  /// dictation bubble beside a focused field, say). A click there goes to the hit window, so the element names no owner
  /// and CU-39's mismatch rule does not apply. A remote view (the panel service's content inside its client's sheet) has
  /// no window of its own above, so it keeps the element side. `windows` front to back, as CGWindowList gives them.
  /// The overlay must sit on a higher layer than the hit window (cu-researcher): an ordinary window of the same layer
  /// that WindowServer skipped is a contradiction, refused, not trusted. Returns the overlay window, or nil.
  static func clickThroughOverlay(elementPid: pid_t, hitNumber: CGWindowID, windows: [WindowOwners.Window], point: CGPoint) -> WindowOwners.Window? {
    guard let hitIndex = windows.firstIndex(where: { $0.number == hitNumber }) else { return nil }
    let hit = windows[hitIndex]
    return windows[..<hitIndex].first { $0.pid == elementPid && $0.layer > hit.layer && $0.bounds.contains(point) }
  }

  static func mismatchOwner(windowApproved: Bool, elementApproved: Bool) -> Side {
    if !windowApproved { return .window }
    return elementApproved ? .window : .element
  }

  /// The hit test's reply when the element is another process's than the window: owner only, by the input rule, with
  /// the element's own process named beside it (CU-39), so the driver can refuse the point unless it is attributed.
  /// Live and the dry run both answer with this.
  static func foreignContent(window: AppRef, element: AppRef, scope: [String]) -> JSON {
    let side = mismatchOwner(windowApproved: window.bundleId.map { scope.contains($0) } ?? false, elementApproved: element.bundleId.map { scope.contains($0) } ?? false)
    let named = side == .window ? window : element
    guard case .object(var fields) = Accessibility.unapproved(bundleId: named.bundleId, pid: named.pid) else { return .null }
    fields["elementOwner"] = .object(["bundleId": .optionalString(element.bundleId), "pid": .int(Int(element.pid))])
    return .object(fields)
  }
}

/// System-presented privacy and permission prompts (CU-76): Allow Paste, TCC and authentication dialogs. Input to one
/// is never the agent's, even inside an approved app's window. Recognised from structure only, never from a title:
/// - a window owned by a system prompt process;
/// - another process's content inside the hit window whose executable lives in the system (a view service drawn
///   inside the app), except the open/save panel service, which is attributed and handled by CU-39;
/// - an element or ancestor with the AXSystemDialog subrole.
/// Targets carry `systemPrompt: true`, capture replies report one present, and the helper refuses pointer input to one
/// and key input while one has focus (`system_prompt`).
enum SystemPrompt {
  static let owners = [
    "com.apple.UserNotificationCenter", "com.apple.SecurityAgent", "com.apple.LocalAuthentication.UIAgent",
    "com.apple.coreservices.uiagent", "com.apple.accessibility.universalAccessAuthWarn", "com.apple.tccd",
  ]
  static let dialogSubrole = "AXSystemDialog"
  static let systemRoots = ["/System/", "/usr/libexec/", "/usr/sbin/", "/usr/bin/"]

  static func isOwner(_ bundleId: String?) -> Bool {
    guard let bundleId else { return false }
    return owners.contains { $0.caseInsensitiveCompare(bundleId) == .orderedSame }
  }

  static func isSystemPath(_ path: String?) -> Bool {
    guard let path else { return false }
    return systemRoots.contains { path.hasPrefix($0) }
  }

  /// Whether a target is part of a system prompt: the hit window's owner, the foreign content's process (bundle and
  /// executable) when the element is another process's, and the subroles of the element and its ancestors.
  /// A target with `systemPrompt: true` added when `marked`.
  static func withMark(_ target: JSON, _ marked: Bool) -> JSON {
    guard marked, case .object(var fields) = target else { return target }
    fields["systemPrompt"] = .bool(true)
    return .object(fields)
  }

  static func marks(windowOwner: String?, foreignBundleId: String?, foreignPath: String?, subroles: [String?]) -> Bool {
    if isOwner(windowOwner) || isOwner(foreignBundleId) { return true }
    if foreignPath != nil || foreignBundleId != nil, foreignBundleId != PanelAttribution.serviceBundleId, isSystemPath(foreignPath) { return true }
    return subroles.contains { $0 == dialogSubrole }
  }
}

/// The AppKit open and save panels mark their window with these Accessibility identifiers: a target inside one gets
/// `panel`, so agent core treats its commits as file_choice even when the panel runs in the app's own process (CU-39,
/// measured: CU Fixture's save sheet is in-process; design file-panels.md). Never a title. A walk that ends in an
/// Accessibility error or at its depth limit before reaching a window or the app is `unknown` - asked each time, never
/// read as 'not a panel' (cu-researcher's fail-closed edge).
enum PanelMarker {
  static let identifiers = ["save-panel": "save", "open-panel": "open"]
  static let maxDepth = 40

  /// How the ancestor walk ended: at a window or the application (a clean top), at an Accessibility error, or at the
  /// depth limit.
  enum Ending: Equatable { case top, error, limit }

  /// `path`: the element and its ancestors, nearest first (identifier, role).
  static func kind(path: [(identifier: String?, role: String?)], ending: Ending) -> String? {
    for node in path.prefix(maxDepth) {
      if let identifier = node.identifier, let kind = identifiers[identifier] { return kind }
      if node.role == "AXWindow" || node.role == "AXApplication" { return nil }
    }
    return ending == .top ? nil : "unknown"
  }
}

/// CU-329 (helper-boundary 0.3.12): the helper's one Accessibility write - AXManualAccessibility = true on an approved
/// app - is undone at the run's end. Read first: an app that already has it set is left alone and not remembered.
/// Otherwise the pid is remembered, and every end writes false back once for each remembered pid still running. Safe
/// from any thread: the lock guards only the set, never an Accessibility call.
enum ManualAccessibilityRestore {
  private static let lock = NSLock()
  private static var remembered = Set<pid_t>()

  /// What the read before the write found: set, unset (false, or "no value"/"unsupported"), or a failed read.
  enum Prior: Hashable { case on, unset, unreadable }

  /// Whether to write true (and remember the pid): only when the read says unset. Already on - the user's or another
  /// assistive app's - is left alone, and a failed read writes nothing (cu-developer-one, helper-boundary 0.3.12).
  static func shouldWrite(prior: Prior) -> Bool { prior == .unset }

  static func remember(_ pid: pid_t) {
    lock.lock(); remembered.insert(pid); lock.unlock()
  }

  /// How the reads before the write came out this run, for the end's log line (cu-researcher: which error an Electron
  /// app returns for an unset attribute shows up here after any run that touched one). Counts only, never a name.
  private static var reads: [Prior: Int] = [:]
  static func recordRead(_ prior: Prior) { lock.lock(); reads[prior, default: 0] += 1; lock.unlock() }
  static func clearReads() { lock.lock(); reads = [:]; lock.unlock() }
  static func readSummary() -> String? {
    lock.lock(); let counts = reads; lock.unlock()
    guard !counts.isEmpty else { return nil }
    return "unset \(counts[.unset] ?? 0), on \(counts[.on] ?? 0), unreadable \(counts[.unreadable] ?? 0)"
  }

  /// The remembered pids to write false back to: those still running, in order.
  static func toRestore(_ pids: Set<pid_t>, isRunning: (pid_t) -> Bool) -> [pid_t] { pids.filter(isRunning).sorted() }

  /// Takes the remembered set once and writes false back to each pid still running; returns the pids written.
  @discardableResult
  static func restoreAll(write: (pid_t) -> Void, isRunning: (pid_t) -> Bool) -> [pid_t] {
    lock.lock(); let taken = remembered; remembered.removeAll(); lock.unlock()
    let pids = toRestore(taken, isRunning: isRunning)
    for pid in pids { write(pid) }
    return pids
  }

  /// Whether a process still exists (kill with signal 0; EPERM means it exists under another user).
  static func processRuns(_ pid: pid_t) -> Bool { kill(pid, 0) == 0 || errno == EPERM }
}

/// CU-322 (D-089): whether an element is, or descends from, an AXWebArea - the page of a browser that exposes its web
/// content (Safari; Chrome with accessibility on), where a hit-test lands on a button or field inside the page. Read
/// from the same ancestor walk as the panel marker: `path` is the element and its ancestors, nearest first (roles).
/// true at an AXWebArea before a window or the application; false at a clean top without one; nil (unknown) when the
/// walk ended at an Accessibility error or the depth limit - agent core treats unknown in a browser as web content.
enum WebArea {
  static let role = "AXWebArea"

  static func contains(path: [String?], ending: PanelMarker.Ending) -> Bool? {
    for role in path.prefix(PanelMarker.maxDepth) {
      if role == Self.role { return true }
      if role == "AXWindow" || role == "AXApplication" { return false }
    }
    return ending == .top ? false : nil
  }
}

/// What lies at a point that no approved window owns, for a drag's held moves (Q-D12, design input-and-targets.md).
enum DesktopPoint: Equatable {
  /// Bare desktop: no window above Finder's desktop, and Finder's desktop itself (not an icon) under the point.
  case bare
  /// One of Finder's desktop icons or its label - a window for this rule.
  case icon
  /// Anything else: another app's window, a widget, the Dock, the menu bar.
  case other
}

/// Q-D12: a drag's held moves may cross approved windows or bare desktop, never a screen corner (hot corners trigger
/// by position, whatever the owner); press and release keep every check.
enum DragPath {
  /// Points within this distance of a display's corner, on both axes, count as the corner.
  static let cornerSize: CGFloat = 8

  static func nearCorner(_ point: CGPoint, displays: [DisplayInfo]) -> Bool {
    displays.contains { display in
      let b = display.bounds
      guard point.x >= b.minX, point.x <= b.maxX, point.y >= b.minY, point.y <= b.maxY else { return false }
      let nearX = point.x - b.minX < cornerSize || b.maxX - point.x <= cornerSize
      let nearY = point.y - b.minY < cornerSize || b.maxY - point.y <= cornerSize
      return nearX && nearY
    }
  }

  /// Finder's Accessibility roles for its desktop itself; any other Finder element at the point is an icon or label.
  /// Measured live before this rule ships (CU-36).
  static let finderDesktopRoles: Set<String> = ["AXScrollArea", "AXGroup"]

  static func classify(finderRole: String?) -> DesktopPoint {
    finderRole.map { finderDesktopRoles.contains($0) } == true ? .bare : .icon
  }
}

/// file-panels.md (#84), the remote case: a sandboxed app's panel is drawn in the client's own sheet window, while its
/// content and Accessibility elements belong to the panel service. That content counts as the client only when the
/// window at the point is owned by the frontmost, approved client, it is that client's attached sheet (its bounds equal
/// an AXSheet frame of the client's focused window, within a point, and it lies directly above a window of the client),
/// and the element belongs to the panel service, its executable on the system volume. Anything else stays foreign
/// (OwnerRule.mismatchOwner refuses it). Never by title.
enum PanelAttribution {
  static let serviceBundleId = "com.apple.appkit.xpc.openAndSavePanelService"
  static let tolerance: CGFloat = 1

  static func attributes(windowOwnerIsFrontmostClient: Bool, clientApproved: Bool, windowBounds: CGRect, sheetFrames: [CGRect], aboveClientWindow: Bool,
                         elementBundleId: String?, elementIsSystem: Bool) -> Bool {
    guard windowOwnerIsFrontmostClient, clientApproved, aboveClientWindow, elementBundleId == serviceBundleId, elementIsSystem else { return false }
    return sheetFrames.contains { sheet in
      abs(sheet.minX - windowBounds.minX) <= tolerance && abs(sheet.minY - windowBounds.minY) <= tolerance
        && abs(sheet.width - windowBounds.width) <= tolerance && abs(sheet.height - windowBounds.height) <= tolerance
    }
  }
}

/// The path a file_choice request shows (file-panels.md): canonical - the folder's symlinks resolved, the file joined
/// to it (resolved too when it exists; a new Save name keeps its last component) - and escaped so it cannot be misread:
/// Unicode control and format characters (bidi overrides, zero-width marks, line breaks) and the backslash itself are
/// written as \u{XXXX} and \\.
/// CU-180 (desktop twin of CU-175/176): the control a click activates. The system hit test returns the DEEPEST
/// element - in web content a label or icon inside a button or link, or inside a clickable group - so from a leaf
/// (static text, image, unnamed group, unknown) the walk climbs to the nearest actionable ancestor: a button-like role
/// or an element whose actions include AXPress. It stops at the window, a sheet, the web area or the application,
/// and never climbs from an element that is itself actionable or not a leaf (a native control is its own target).
enum Actionable {
  struct Node: Equatable {
    var role: String?; var actions: [String]; var titled: Bool
    var frame: CGRect? = nil
    var childCount: Int? = nil
  }
  /// The element to describe, and whether AXPress means anything there (false under root delegation).
  struct Pick: Equatable { var index: Int; var pressSignal: Bool }
  static let roles: Set<String> = ["AXButton", "AXLink", "AXMenuItem", "AXMenuButton", "AXCheckBox", "AXRadioButton", "AXPopUpButton", "AXDisclosureTriangle"]
  static let leafRoles: Set<String> = ["AXStaticText", "AXImage", "AXGroup", "AXUnknown"]
  static let stopRoles: Set<String> = ["AXWindow", "AXSheet", "AXWebArea", "AXApplication"]
  static let maxHops = 8

  static func isActionable(_ node: Node, press: Bool = true) -> Bool { node.role.map { roles.contains($0) } ?? false || (press && node.actions.contains("AXPress")) }

  /// Root delegation (cu-developer-two; the desktop twin of the browser's body-pointer rule): WebKit gives an element
  /// AXPress when ANY ancestor has a click listener, and React and other frameworks attach every listener to a page-wide
  /// container - so every text under it is 'pressable'. A press such a container carries says nothing: an ancestor on
  /// the chain below AXWebArea, at any depth (Next.js #__next > div, Vue #app > div.app - cu-researcher), carries
  /// AXPress and is the page - the web area's only child, or at least 90% of its width and half its height. WebKit
  /// leaves plain wrapper divs out of the tree, so a small clickable element near the top keeps its press.
  static func rootDelegated(_ chain: [Node]) -> Bool {
    guard let web = chain.firstIndex(where: { $0.role == "AXWebArea" }), web >= 1 else { return false }
    let area = chain[web]
    for index in 1..<web where chain[index].actions.contains("AXPress") {
      if index == web - 1, area.childCount == 1 { return true }
      guard let inner = chain[index].frame, let outer = area.frame, outer.width > 0, outer.height > 0 else { continue }
      if inner.width >= 0.9 * outer.width && inner.height >= 0.5 * outer.height { return true }
    }
    return false
  }

  /// Content leaves - text and images - climb even when they carry AXPress themselves: WebKit gives the text inside a
  /// clickable <div> its ancestor's press (cu-verifier's 0.2.42 row: delete-div stayed an unnamed AXStaticText).
  static let contentRoles: Set<String> = ["AXStaticText", "AXImage"]

  /// The element to describe in `chain` (the hit element first, then its ancestors nearest first, up to the web area
  /// or window), and whether a press counts there.
  static func choose(_ chain: [Node]) -> Pick {
    let press = !rootDelegated(chain)
    guard let hit = chain.first, hit.role.map({ leafRoles.contains($0) }) ?? true else { return Pick(index: 0, pressSignal: press) }
    if isActionable(hit, press: press), !(hit.role.map { contentRoles.contains($0) } ?? false) { return Pick(index: 0, pressSignal: press) }
    // A named group is a target in its own right (a labelled region); only an unnamed one is a leaf.
    if hit.role == "AXGroup", hit.titled { return Pick(index: 0, pressSignal: press) }
    for index in chain.indices.dropFirst().prefix(maxHops) {
      let node = chain[index]
      if let role = node.role, stopRoles.contains(role) { break }
      if isActionable(node, press: press) { return Pick(index: index, pressSignal: press) }
    }
    return Pick(index: 0, pressSignal: press)
  }

  static func pick(_ chain: [Node]) -> Int { choose(chain).index }
}

/// CU-180: an element's name. Its own title or description first; else an actionable control takes the display text of
/// the labels inside it (the AXStaticText values below it - display text, never a text entry's or a secure field's
/// value, D-060). Anything else stays unnamed - a bare paragraph too: reading text never takes a name, the browser's
/// rule (cu-researcher, CU-176's designer), so a mail body or help text that mentions 'delete' is not asked about.
enum TargetName {
  /// A pressable static text (a clickable text, WebKit's AXPress on the words of a <div onclick>) is named by its own
  /// words - text a click activates, as the browser names an onclick target (cu-developer-one's rule). Plain reading
  /// text, which carries no press, stays unnamed.
  static func pick(own: String?, role: String?, actionable: Bool, displayText: () -> String?, staticValue: () -> String? = { nil }) -> String? {
    if let own, !own.isEmpty { return own }
    guard actionable else { return nil }
    if role == "AXStaticText" {
      return staticValue().map { String($0.trimmingCharacters(in: .whitespacesAndNewlines).prefix(80)) }.flatMap { $0.isEmpty ? nil : $0 }
    }
    return displayText()
  }
}

/// CU-190: the default button as read - `button` the element shape or null, `read` true only when the read reached a
/// sheet or window and AXDefaultButton answered (a button, or a positive none: no value, attribute unsupported); false
/// when any read on the way failed (focus unreadable, AX refused or timed out, no window), so agent core can ask
/// instead of treating an unreadable default button as none (CU-188's fail-open).
struct DefaultButtonRead: Equatable {
  var button: JSON
  var read: Bool
  /// CU-412: with no native default in a web area, the focus's form's submit-like buttons when two or three
  /// (DefaultCandidates), and `more` when there are more or the scan was cut short - agent core asks the strictest class
  /// among them, or unknown.
  var candidates: [JSON] = []
  var more = false
  static let failed = DefaultButtonRead(button: .null, read: false)
}

/// CU-418 option (b) (cu-coordinator 14:19Z, the Medium batch): a toggle's state from its AXValue - an AXCheckBox (also a
/// switch or a toggle by subrole) or an AXRadioButton: 0 off, 1 on, 2 mixed. Only these roles' AXValue is ever read (a
/// toggle's state, never text); any other value, or another role, gives nothing.
enum ToggleState {
  static let roles: Set<String> = ["AXCheckBox", "AXRadioButton"]
  static func reads(role: String?) -> Bool { role.map { roles.contains($0) } ?? false }
  static func checked(role: String?, value: Int?) -> JSON? {
    guard reads(role: role), let value else { return nil }
    switch value {
    case 0: return .bool(false)
    case 1: return .bool(true)
    case 2: return .string("mixed")
    default: return nil
    }
  }
}

/// CU-763 (the helper half of CU-754): a toggle's row context - the name of the list, table or pane it sits in - so agent
/// core can tell a privacy grant ('Terminal' under 'Full Disk Access') from a plain switch. `list` is the nearest titled
/// container above the toggle (a table, outline, list, group, scroll area or tab group, by its AXTitle, else its
/// AXDescription), else its window's title (System Settings titles the window with the pane's name); `hints` holds the
/// farther names (the shape is the web driver's { list, hints }, CU-443). Names only, never a value; each at most `maxText` UTF-16 units.
/// 0.2.76 (CU-763, cu-verifier's 0.2.75 close: no row context on CU Fixture's privacy pane): an untitled list - a table,
/// outline or list, or the scroll area holding it - is named by its heading (`heading`): its title element's shown words,
/// else the nearest static text before it among its parent's children (a privacy pane states the grant in a header
/// beside its list), cut to its first clause; and the window's title is the one the ancestor walk reaches.
/// 0.2.76 review fold (cu-verifier on #1522): a nearer name no longer hides a farther one - every farther name the walk
/// read rides in `hints` (`pick`); and the look for a heading stops at a sibling that is a list or holds one (`heading`).
/// 0.2.77 (CU-839, cu-researcher's held-out on #1522: a 77-character first clause read nothing): a name over maxText - a
/// heading's first clause, a container's title or description, the window's title - is cut at its last word end within
/// maxText (`clean`), not dropped; with no word end there it still reads nothing (never a mid-word fragment).
/// 0.2.77 (CU-840 cross-check on #1534): maxText counts UTF-16 units, the unit the driver's reader counts
/// (toggleRowContextOf keeps a name of at most 60 `.length`), not Characters - an emoji or a combining mark is more than
/// one unit, so a 60-Character name could be over 60 units and dropped at the driver, the row reading no context.
enum RowContext {
  static let maxDepth = 8
  static let maxText = 60
  /// How many of a list's earlier siblings are looked at for its heading, and the most children a parent may have for
  /// the look to happen at all (a huge flat parent is not a pane).
  static let maxSiblings = 24
  static let maxChildren = 200
  /// How many of an earlier sibling's own children are looked at for a list (one level only).
  static let maxNested = 12
  /// The most hints `pick` gives: agent core's boundary (toggleRowContextOf) keeps three.
  static let maxHints = 3
  static let containerRoles: Set<String> = ["AXTable", "AXOutline", "AXList", "AXGroup", "AXScrollArea", "AXTabGroup"]
  /// The containers a heading may name: a list and the scroll area that holds it.
  static let listRoles: Set<String> = ["AXTable", "AXOutline", "AXList", "AXScrollArea"]
  struct Container { var role: String?; var title: String?; var description: String?; var heading: String? = nil }
  /// One earlier sibling of a list: its role, its shown words only when it is a static text, and its own children's roles
  /// (one level, at most maxNested; read only for a sibling that is neither a static text nor a list).
  struct Sibling {
    var role: String?; var text: String?; var childRoles: [String?] = []
    /// A list, or a sibling holding one among its direct children (a group wrapping the previous section's list).
    var holdsList: Bool { ([role] + childRoles).contains { $0.map { RowContext.listRoles.contains($0) } ?? false } }
  }

  /// Whitespace collapsed; nil when empty. Over maxText UTF-16 units, its cut at a word end (`wordCut`), nil when there
  /// is none.
  static func clean(_ text: String?) -> String? {
    guard let text else { return nil }
    let short = text.split(whereSeparator: { $0.isWhitespace }).joined(separator: " ")
    if short.isEmpty { return nil }
    return short.utf16.count > maxText ? wordCut(short) : short
  }

  /// CU-839: a collapsed text cut before its last space within its first maxText + 1 UTF-16 units of whole Characters
  /// (a word ending at maxText stays whole), then trailing ',', ';', ':', a dash standing as a word and spaces dropped;
  /// nil when there is no such space or nothing is left - never a mid-word fragment, never half a Character.
  static func wordCut(_ text: String) -> String? {
    var units = 0
    var end = text.startIndex
    for index in text.indices {
      units += text[index].utf16.count
      if units > maxText + 1 { break }
      end = text.index(after: index)
    }
    guard let space = text[..<end].lastIndex(of: " ") else { return nil }
    var head = String(text[..<space])
    while let last = head.last {
      if ",;: ".contains(last) { head.removeLast() }
      else if "-\u{2013}\u{2014}".contains(last), head.count == 1 || head.dropLast().last == " " { head.removeLast() }
      else { break }
    }
    return head.isEmpty ? nil : head
  }

  /// A heading's first clause: cut at the first spaced dash (' - ', ' – ', ' — '), ': ' or sentence end ('. ', '? ',
  /// '! '), a trailing '.', ':' or ';' dropped, then `clean`. 'Full Disk Access - allow the applications below ...' gives
  /// 'Full Disk Access'; a hyphenated word ('Wi-Fi') or a '&' is never a cut.
  static func firstClause(_ text: String?) -> String? {
    guard let text else { return nil }
    let flat = text.split(whereSeparator: { $0.isWhitespace }).joined(separator: " ")
    var cut = flat.endIndex
    for mark in [" - ", " \u{2013} ", " \u{2014} ", ": ", ". ", "? ", "! "] {
      if let range = flat.range(of: mark), range.lowerBound < cut { cut = range.lowerBound }
    }
    var head = String(flat[..<cut])
    while let last = head.last, ".:;".contains(last) { head.removeLast() }
    return clean(head)
  }

  /// A list's heading. The nearest decides: a title element's words (`titleElement`, nil when the list has none) decide
  /// alone - when their first clause does not read there is no heading, and no static text is looked for. Else the
  /// NEAREST static text among the siblings before it (`siblings` in parent order, `index` the list's own position) -
  /// looked for at most maxSiblings back and never past another list or a sibling holding one (`holdsList`: that text
  /// heads the other list); when its first clause does not read, there is no heading (an older text is not this list's).
  static func heading(titleElement: String?, siblings: [Sibling], index: Int?) -> String? {
    if let titleElement { return firstClause(titleElement) }
    guard let index, index > 0, index <= siblings.count else { return nil }
    for sibling in siblings[max(0, index - maxSiblings)..<index].reversed() {
      if sibling.role == "AXStaticText" { return firstClause(sibling.text) }
      if sibling.holdsList { return nil }
    }
    return nil
  }

  /// A container's name as `pick` reads it: its title, else its description, else (a list or its scroll area) its
  /// heading; nil for a role that is not a container or when nothing reads.
  static func containerName(_ container: Container) -> String? {
    guard let role = container.role, containerRoles.contains(role) else { return nil }
    return clean(container.title) ?? clean(container.description) ?? (listRoles.contains(role) ? clean(container.heading) : nil)
  }

  /// The row context from the toggle's ancestors (nearest first, at most maxDepth) and its window's title; nil when no
  /// name reads. The nearest container that reads wins (`containerName`), else the window's title. Every farther name the
  /// walk read - a farther container's, then the window's title - goes in `hints`, nearest first, without repeats or the
  /// winner (cu-verifier on #1522: a heading 'Apps' must not hide the window title 'Camera Access' that 0.2.75 named);
  /// at most maxHints, the window's title kept among them.
  static func pick(_ ancestors: [Container], windowTitle: String?) -> JSON? {
    let window = clean(windowTitle)
    var names: [String] = ancestors.prefix(maxDepth).compactMap { containerName($0) }
    if let window { names.append(window) }
    guard let list = names.first else { return nil }
    var hints: [String] = []
    for name in names.dropFirst() where name != list && !hints.contains(name) { hints.append(name) }
    if hints.count > maxHints {
      if let window, let at = hints.firstIndex(of: window), at >= maxHints { hints = Array(hints.prefix(maxHints - 1)) + [window] }
      else { hints = Array(hints.prefix(maxHints)) }
    }
    return .object(["list": .string(list), "hints": .array(hints.map { JSON.string($0) })])
  }
}

/// CU-448 (the desktop half of CU-443's dial row; scope table r1a): a pressed row with no verb of its own that holds a
/// link placing a call - a contact row in a phone or chat app - says so (`dialHref: true`), as the chrome driver's
/// dialHref does (page-scripts.mjs DIAL_HREF). A boolean only, never the URL, scheme or number (D-107). The row is the
/// hit itself, or the first row among the next maxUp ancestors of a hit with no verb of its own (a verb on the way ends
/// the walk); its links are read breadth first below it, at most maxDepth levels and maxElements elements, within a
/// budget of its own. Past a bound, or where an element cannot be read, the row reads as before (no key): a named
/// limit at main's answer, never an ask taken away.
enum DialRow {
  static let maxUp = 3
  static let maxDepth = 3
  static let maxElements = 20
  /// FormContext's precedent: the most one describe() may spend on this read.
  static let budgetSeconds = 0.08
  /// The schemes that place a call: the chrome driver's DIAL_HREF (page-scripts.mjs), the whole scheme, in any case.
  static let schemes: Set<String> = ["tel", "sip", "sips", "callto", "facetime", "facetime-audio"]
  /// The browser's isRow: a row or a cell; a group only as a direct child of a list, table or outline (a generic group or
  /// pane is never itself the row).
  static let rowRoles: Set<String> = ["AXRow", "AXCell"]
  static let groupRowParents: Set<String> = ["AXList", "AXTable", "AXOutline"]
  /// The browser's hasVerb: a control that is its own verb. A hit with one is never walked; one on the way up ends the walk.
  static let verbRoles: Set<String> = ["AXButton", "AXLink", "AXCheckBox", "AXRadioButton", "AXMenuItem", "AXMenuButton", "AXPopUpButton",
                                       "AXTextField", "AXTextArea", "AXComboBox", "AXSlider", "AXIncrementor", "AXDisclosureTriangle"]

  static func isRow(role: String?, parentRole: String?) -> Bool {
    guard let role else { return false }
    if rowRoles.contains(role) { return true }
    return role == "AXGroup" && (parentRole.map { groupRowParents.contains($0) } ?? false)
  }

  static func isVerb(_ role: String?) -> Bool { role.map { verbRoles.contains($0) } ?? false }

  /// Whether a link's URL places a call: the text before its first ':' is one of `schemes`, in any case.
  static func dials(_ url: String?) -> Bool {
    guard let url, let colon = url.firstIndex(of: ":") else { return false }
    return schemes.contains(url[..<colon].lowercased())
  }

  /// The row a hit is read through: the hit when it is a row; for a hit with no verb of its own, the first row among its
  /// next maxUp ancestors, unless a verb comes first; else nil. Reads parents and roles only as far as it needs.
  static func row<Node>(hit: Node, role hitRole: String?, parent: (Node) -> Node?, role: (Node) -> String?) -> Node? {
    var node = hit
    var nodeRole = hitRole
    for level in 0...maxUp {
      // A row or cell needs no parent read; a group is a row only by its parent's role.
      if isRow(role: nodeRole, parentRole: nil) { return node }
      if isVerb(nodeRole) { return nil }
      let group = nodeRole == "AXGroup"
      guard group || level < maxUp, let above = parent(node) else { return nil }
      let aboveRole = role(above)
      if group, isRow(role: nodeRole, parentRole: aboveRole) { return node }
      guard level < maxUp else { return nil }
      node = above
      nodeRole = aboveRole
    }
    return nil
  }

  /// Breadth first below the row: at most maxDepth levels and maxElements elements read, until `deadline`; true at the
  /// first AXLink whose URL dials. An element whose children cannot be read gives none (skipped).
  static func holdsDial<Node>(row: Node, children: (Node) -> [Node], role: (Node) -> String?, url: (Node) -> String?,
                              deadline: Date, now: () -> Date = { Date() }) -> Bool {
    var level = [row]
    var read = 0
    for _ in 1...maxDepth {
      var next: [Node] = []
      for parent in level {
        if now() >= deadline { return false }
        for child in children(parent) {
          if read >= maxElements || now() >= deadline { return false }
          read += 1
          if role(child) == "AXLink", dials(url(child)) { return true }
          next.append(child)
        }
      }
      if next.isEmpty { return false }
      level = next
    }
    return false
  }

  /// The whole read for one described element: its row (`row`), then that row's links (`holdsDial`), one budget for both.
  static func dialHref<Node>(hit: Node, role hitRole: String?, parent: (Node) -> Node?, children: (Node) -> [Node],
                             role: (Node) -> String?, url: (Node) -> String?, now: () -> Date = { Date() }) -> Bool {
    if isVerb(hitRole) { return false }
    let deadline = now().addingTimeInterval(budgetSeconds)
    guard let found = row(hit: hit, role: hitRole, parent: parent, role: role) else { return false }
    return holdsDial(row: found, children: children, role: role, url: url, deadline: deadline, now: now)
  }
}

/// CU-412 (cu-coordinator 11:27Z, the desktop half): HTML submits a form on Return in a field even when its only submit
/// controls are role=button divs, which the window's AXDefaultButton never names. In a web area whose window reads no
/// default button, the focus's form - the nearest ancestor within 4 levels that is a form landmark or holds a
/// submit-like button, never past the page's root, a sheet or the window - gives its enabled AXButtons as Return's
/// candidates: one is the default button, two or three are candidates, more (or a scan cut short) is unknown. AX shows a
/// <button type=submit> and a div role=button alike (both AXButton), so every enabled button counts (fail closed).
enum DefaultCandidates {
  static let maxLevels = 4
  static let maxCandidates = 3
  struct Level: Equatable {
    var role: String?
    var subrole: String?
    var buttons: Int
    var truncated: Bool
  }
  enum Step: Equatable { case form, stop, unread, next }
  /// One ancestor: the page's root, a stop role or the window ends the walk; a scan cut short is unread; a form landmark
  /// or a level holding a submit-like button is the form; a sheet without one ends the walk; anything else passes it on.
  static func step(_ level: Level) -> Step {
    if let role = level.role, FormContext.stopRoles.contains(role) || role == "AXWindow" { return .stop }
    if level.truncated { return .unread }
    if level.subrole == "AXLandmarkForm" || level.buttons > 0 { return .form }
    return level.role == "AXSheet" ? .stop : .next
  }
  /// Whether a level is scanned at all (never the page's root, a stop role or the window).
  static func scans(role: String?) -> Bool { !(role.map { FormContext.stopRoles.contains($0) || $0 == "AXWindow" } ?? false) }
  enum Pick: Equatable { case form(Int), none, unread }
  /// `levels`: the focus's ancestors, nearest first, each with its enabled submit-like buttons counted.
  static func pick(_ levels: [Level]) -> Pick {
    for (index, level) in levels.prefix(maxLevels).enumerated() {
      switch step(level) {
      case .form: return .form(index)
      case .stop: return .none
      case .unread: return .unread
      case .next: continue
      }
    }
    return .none
  }
  /// cu-coordinator 11:35Z (the policy takes the union): a default button that has no name - nothing for agent core to
  /// judge - also looks for the form's candidates; a named one stands alone.
  static func looks(defaultTitle: String?, defaultRead: Bool) -> Bool {
    guard defaultRead else { return false }
    return (defaultTitle ?? "").trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
  }
  enum Outcome: Equatable { case none, one, some(Int), more }
  static func outcome(count: Int, truncated: Bool) -> Outcome {
    if truncated || count > maxCandidates { return .more }
    switch count {
    case 0: return .none
    case 1: return .one
    default: return .some(count)
    }
  }
}

/// CU-190: what an Accessibility read's error code says - a value, a positive none, or a failure.
enum AXRead: Equatable {
  case value, none, failed
  static func outcome(_ code: AXError) -> AXRead {
    switch code {
    case .success: return .value
    case .noValue, .attributeUnsupported: return .none
    default: return .failed
    }
  }
}

/// CU-187: the caption of a NON-entry element - the label that says what it shows, for a copy or drag from it (an IBAN
/// shown as text beside the label 'IBAN'). Copy-caption rule 2 (cu-developer-one, (b)): its AXTitleUIElement's text;
/// else its column's header JOINED with its row's key - the row header (AXRowHeaderUIElements at the row's AXIndex), or
/// in a two-cell row its first cell. A two-cell row cannot tell key | value from a two-column data table, and the join
/// carries the class either way: 'Field | Value' / 'IBAN | x' -> 'Value · IBAN'; 'Name | IBAN' / 'Ada | x' ->
/// 'IBAN · Ada'; headerless 'IBAN | x' -> 'IBAN'; a wide data table without row headers -> its column header. Display
/// text of other elements only - never the element's own value - trimmed and capped at 80 characters; null for a text
/// entry (its name already says) or when none is found. A first-column datum can sit inside the caption (never
/// recorded, meets only word rules - a named limit).
/// CU-349: a field's placeholder (AXPlaceholderValue) - the words a page or app shows in an empty box ('One-time code',
/// 'CVV') - reported beside the name so the consent field rules can ask where no title or caption was read. Entry roles
/// only (and a secure field); trimmed; more than 80 characters reads as none, never cut mid-word; empty reads as none.
/// Never the field's value: describe() reads AXPlaceholderValue, not AXValue, for an entry.
enum Placeholder {
  static let maxLength = 80
  static func applies(role: String?) -> Bool { role.map { TextEntries.entryRoles.contains($0) || $0 == "AXSecureTextField" } ?? false }
  static func pick(role: String?, raw: String?) -> String? {
    guard applies(role: role) else { return nil }
    guard let text = raw?.trimmingCharacters(in: .whitespacesAndNewlines), !text.isEmpty, text.count <= maxLength else { return nil }
    return text
  }
}

/// CU-507 (desktop half): what a dialog asks, for a button inside it - so agent core can judge a generic 'OK' or
/// 'Continue' by the dialog's words, as the web route does with role=dialog / alertdialog. The container is the nearest
/// AXSheet, or an AXWindow whose subrole is AXDialog / AXSystemDialog (an NSAlert's window is one). dialogName is the
/// container's title when it has one, else its first static text; dialogDescription the next static text. Static texts
/// only (their shown words) - never a field's value. Whitespace collapsed, trimmed, at most 300 characters (cut, as the
/// words that decide come first); empty reads as none.
enum DialogText {
  static let maxLength = 300
  static let maxDepth = 12
  static let maxTexts = 60
  static let containerSubroles: Set<String> = ["AXDialog", "AXSystemDialog"]
  /// Only a button carries it: the generic confirm control CU-507 judges (and Return's default button).
  static func applies(role: String?) -> Bool { role == "AXButton" }
  static func isContainer(role: String?, subrole: String?) -> Bool {
    role == "AXSheet" || (role == "AXWindow" && containerSubroles.contains(subrole ?? ""))
  }
  static func clean(_ raw: String?) -> String? {
    guard let raw else { return nil }
    let text = raw.split(whereSeparator: { $0.isWhitespace }).joined(separator: " ")
    return text.isEmpty ? nil : String(text.prefix(maxLength))
  }
  static func pick(title: String?, texts: [String?]) -> (name: String?, description: String?) {
    let words = texts.compactMap(clean)
    if let title = clean(title) { return (title, words.first) }
    return (words.first, words.dropFirst().first)
  }
  /// A control's own label is never the dialog's words (cu-developer-two's #737 note): the walk below a dialog does not
  /// descend into these roles, so a SwiftUI button's AXStaticText child ('Delete') cannot become a sibling button's
  /// dialogName in a sheet with no title and no message text.
  static let controlRoles: Set<String> = ["AXButton", "AXPopUpButton", "AXMenuButton", "AXCheckBox", "AXRadioButton", "AXDisclosureTriangle", "AXLink"]
  /// Breadth first below `root`, at most `limit` nodes, never into a control's subtree (the control itself is listed).
  static func walk<Node>(_ root: Node, limit: Int, children: (Node) -> [Node], role: (Node) -> String?) -> [Node] {
    var out: [Node] = []
    var queue = children(root)
    while !queue.isEmpty, out.count < limit {
      let next = queue.removeFirst()
      out.append(next)
      if !controlRoles.contains(role(next) ?? "") { queue += children(next) }
    }
    return out
  }
}

/// CU-588 (the desktop half of CU-585): a button carries the words its sheet's or window's text entries show - what a
/// typed-word confirmation asks to be typed ('Type DELETE to confirm' as an entry's placeholder, beside a bare 'Confirm'),
/// read where no static text says it (CU-507's dialogName already carries a sheet's static texts). For each entry (a text
/// field, text area or combo box; a secure field's label too, never its value): its label - AXTitleUIElement's shown
/// words, else AXDescription, else AXPlaceholderValue - then its help text (AXHelp) on its own. Whitespace collapsed; a
/// text over 80 characters is none (never cut); at most 3 texts, no repeats. Never an entry's AXValue. Pure.
enum FormEntries {
  static let maxTexts = 3
  static let maxLength = 80
  static let maxScan = 120
  static let maxEntries = 12
  static let entryRoles: Set<String> = ["AXTextField", "AXTextArea", "AXComboBox"]
  static func isEntry(role: String?) -> Bool { entryRoles.contains(role ?? "") }
  /// The containers that bound a button's own form in a window: a group, a scroll area, a split or tab pane, a toolbar.
  static let groupRoles: Set<String> = ["AXGroup", "AXScrollArea", "AXSplitGroup", "AXTabGroup", "AXToolbar", "AXLayoutArea"]
  /// The button's own form in a window (cu-researcher's #895 note): `chainRoles` are its ancestors' roles, nearest first,
  /// up to the window. The scope is its nearest group (groupRoles) - an entry in another pane never lends to it, so a
  /// toolbar's 'Export' reads no danger-zone prompt - else, for a flat panel with no group below the window, the window.
  /// nil when the chain is empty. Named limit: a Confirm in a nested button-row group reads only that row.
  static func scope(_ chainRoles: [String?]) -> Int? {
    if let group = chainRoles.firstIndex(where: { groupRoles.contains($0 ?? "") }) { return group }
    return chainRoles.isEmpty ? nil : chainRoles.count - 1
  }
  /// `entries`: per entry, [label from AXTitleUIElement, AXDescription, AXPlaceholderValue, AXHelp].
  static func pick(_ entries: [[String?]]) -> [String] {
    var out: [String] = []
    func keep(_ raw: String?) {
      guard out.count < maxTexts, let raw else { return }
      let text = raw.split(whereSeparator: { $0.isWhitespace }).joined(separator: " ")
      if !text.isEmpty, text.count <= maxLength, !out.contains(text) { out.append(text) }
    }
    for entry in entries {
      guard out.count < maxTexts else { break }
      keep(entry.prefix(3).compactMap { $0 }.first { !$0.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty })
      if entry.count > 3 { keep(entry[3]) }
    }
    return out
  }
}

/// CU-380: whether a menu is tracking - any on-screen window at the pop-up menu level (kCGPopUpMenuWindowLevel, 101),
/// which every open menu bar menu, context menu and pop-up button menu is drawn in, whoever owns it. Visible windows only
/// (alpha above 0, a non-empty frame). Another window at that level counts too - the named over-ask (Return then asks).
enum MenuTracking {
  static let popUpMenuLevel = 101
  static func open(_ windows: [(layer: Int, alpha: Double, bounds: CGRect)]) -> Bool {
    windows.contains { $0.layer == popUpMenuLevel && $0.alpha > 0 && $0.bounds.width > 0 && $0.bounds.height > 0 }
  }
}

/// CU-377: whether a pasteboard's type names say it holds a file - a file URL (public.file-url) or the legacy filenames
/// type. Type names only: no path, no content (D-060). nil when the types could not be read (the caller asks).
enum PasteboardTypes {
  static let fileTypes: Set<String> = ["public.file-url", "NSFilenamesPboardType"]
  static func hasFile(_ types: [String]?) -> Bool? {
    guard let types else { return nil }
    return types.contains { fileTypes.contains($0) }
  }
}

/// CU-372: a pop-up button's menu items as AX shows them while it is closed - read from its AXMenu child, never by
/// opening it (attributes only, no action performed). The driver turns the shape into the items a type or an arrow moves the button
/// through (typeOptions / keyTarget, as CU-370 does for a web select). Unread is never an empty list: no menu child, a
/// failed read, no titled item, or more than 50 items give `unread: true`, which agent core asks on. Pure, so the unit
/// tests decide it.
enum PopUpItems {
  static let maxItems = 50
  static let maxTitle = 80
  struct Item {
    let title: String?
    let enabled: Bool?
  }

  /// `items` nil when no AXMenu child could be read. Separators (no title) are skipped; titles are trimmed and cut at
  /// 80 characters; an item whose AXEnabled cannot be read counts as enabled (it may be landed on - the safe side).
  /// `pullsDown`: a pull-down button (AppKit gives it AXMenuButton) - its title is a fixed label and Return or Space
  /// opens a menu of actions, so the shape says so and its selected index is never read (cu-researcher's case 2).
  static func shape(selected: String?, items: [Item]?, pullsDown: Bool = false) -> JSON {
    let chosen = selected.map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }.flatMap { $0.isEmpty ? nil : String($0.prefix(maxTitle)) }
    var unreadShape: [String: JSON] = ["unread": .bool(true), "selected": .optionalString(chosen)]
    if pullsDown { unreadShape["pullsDown"] = .bool(true) }
    let unread = JSON.object(unreadShape)
    guard let items else { return unread }
    let titled = items.compactMap { item -> (title: String, enabled: Bool)? in
      guard let title = item.title?.trimmingCharacters(in: .whitespacesAndNewlines), !title.isEmpty else { return nil }
      return (String(title.prefix(maxTitle)), item.enabled ?? true)
    }
    guard !titled.isEmpty, titled.count <= maxItems else { return unread }
    // cu-researcher's case 1: a selected title two items share leaves the neighbour of an arrow unknown - unread.
    if let chosen, titled.filter({ $0.title == chosen }).count > 1 { return unread }
    let index = pullsDown ? nil : chosen.flatMap { name in titled.firstIndex { $0.title == name } }
    var read: [String: JSON] = [
      "items": .array(titled.map { .object(["title": .string($0.title), "enabled": .bool($0.enabled)]) }),
      "selected": .optionalString(chosen),
      "selectedIndex": index.map { .int($0) } ?? .null,
    ]
    if pullsDown { read["pullsDown"] = .bool(true) }
    return .object(read)
  }
}

/// CU-361: the layout label of an unnamed entry - a static text beside it on screen, as VoiceOver reads one when no
/// AXTitleUIElement links them: a plain box whose only label sits to its left ('Password  [      ]') or just above it.
/// describe() asks for it only for an entry with no title, no caption and no placeholder; agent core uses it
/// upgrade-only (it can make a field ask, never stop one asking). Frames are global top-left points (y grows down).
/// Left: the candidate ends at or before the box's left edge (2 pt slack), at most `leftGap` away, its centre within
/// half the box's height of the box's centre (the same row); the nearest wins. Else above: the candidate ends at or
/// before the box's top (2 pt slack), at most `aboveGap` away, overlapping the box horizontally; the nearest wins. Left
/// beats above. Trimmed; empty or more than 80 characters reads as none, never cut. Static texts' shown words only -
/// never the entry's own value. Named limits (cu-researcher, #386): a right-to-left layout's label on the right is not
/// read; a window past the 400-descendant walk gives none (today's behaviour). The driver drops a sensitive-looking value.
enum NearbyLabel {
  static let maxLength = 80
  static let leftGap: CGFloat = 120
  static let aboveGap: CGFloat = 24
  struct Candidate { let text: String; let frame: CGRect }

  static func pick(box: CGRect, candidates: [Candidate]) -> String? {
    let left = candidates
      .filter { $0.frame.maxX <= box.minX + 2 && box.minX - $0.frame.maxX <= leftGap && abs($0.frame.midY - box.midY) <= box.height / 2 }
      .min { box.minX - $0.frame.maxX < box.minX - $1.frame.maxX }
    let above = candidates
      .filter { $0.frame.maxY <= box.minY + 2 && box.minY - $0.frame.maxY <= aboveGap && $0.frame.maxX > box.minX && $0.frame.minX < box.maxX }
      .min { box.minY - $0.frame.maxY < box.minY - $1.frame.maxY }
    guard let text = (left ?? above)?.text.trimmingCharacters(in: .whitespacesAndNewlines), !text.isEmpty, text.count <= maxLength else { return nil }
    return text
  }
}

enum Caption {
  /// CU-209: which elements count as text entries for the caption rule - an entry role whose value can be set (or a
  /// secure field, always). A read-only text view (AXTextArea, value not settable) shows text like a label does, so it
  /// is captioned like displayed text; an editable entry's own name already says what it is.
  static func isEntry(role: String?, settable: Bool) -> Bool {
    guard let role else { return false }
    if role == "AXSecureTextField" { return true }
    return TextEntries.entryRoles.contains(role) && settable
  }

  static func pick(isEntry: Bool, titleElement: String?, columnHeader: String?, rowHeader: String? = nil, rowFirstCell: String?) -> String? {
    guard !isEntry else { return nil }
    func clean(_ text: String?) -> String? { text.map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }.flatMap { $0.isEmpty ? nil : $0 } }
    if let title = clean(titleElement) { return String(title.prefix(80)) }
    let key = clean(rowHeader) ?? clean(rowFirstCell)
    switch (clean(columnHeader), key) {
    // Deduplicated, as the browser half: a key equal to its column header says it once.
    case let (column?, key?) where column.caseInsensitiveCompare(key) == .orderedSame: return String(column.prefix(80))
    case let (column?, key?): return String("\(column) · \(key)".prefix(80))
    case let (column?, nil): return String(column.prefix(80))
    case let (nil, key?): return String(key.prefix(80))
    default: return nil
    }
  }

  /// A target lifted from the hit (a value inside a pressable row or card) takes the hit leaf's caption first, else its
  /// own (cu-developer-two's residual; policy reads a caption only for a copy or drag source, never a click's verdict).
  static func forTarget(own: String?, leaf: String?) -> String? { leaf ?? own }
}

/// CU-157: a window's text entries judged by character counts alone. `read` gives each element's role, subrole and
/// count (nil when the attribute fails) and its children, so the rule is testable without Accessibility.
enum TextEntries {
  static let entryRoles: Set<String> = ["AXTextField", "AXTextArea", "AXComboBox", "AXSearchField"]
  static let limit = 4000

  struct Node { var role: String?; var subrole: String?; var count: Int?; var children: [Node] }

  /// True if any entry has characters; else nil if anything was unread (a secure field, web content, an entry with
  /// no count, the walk's cap) or the window has no text entry at all (a custom-drawn editor exposes no entry role -
  /// cu-verifier); else false.
  static func judge(_ root: Node) -> Bool? {
    var unread = false, seen = 0, entries = 0, stack = [root]
    while let node = stack.popLast() {
      seen += 1
      if seen > limit { unread = true; break }
      let role = node.role ?? ""
      if role == "AXWebArea" { unread = true; continue }
      if node.subrole == "AXSecureTextField" || role == "AXSecureTextField" { unread = true; continue }
      if entryRoles.contains(role) {
        entries += 1
        guard let count = node.count else { unread = true; continue }
        if count > 0 { return true }
      }
      stack.append(contentsOf: node.children)
    }
    return unread || entries == 0 ? nil : false
  }

  /// A live scan that hit its own budget is unread unless text was already found.
  static func afterCap(_ verdict: Bool?, capped: Bool) -> Bool? { capped && verdict != true ? nil : verdict }
}

/// CU-154: a menu item's key equivalent as the protocol carries it - `char` (1-4 characters, no control characters,
/// else null) and `modifiers` (AXMenuItemCmdModifiers, 0-15: Command alone is 0; +1 Shift, +2 Option, +4 Control,
/// +8 no Command; else null), each validated on its own; nil when neither is usable.
enum KeyEquivalent {
  static func shape(char: String?, modifiers: Int?) -> JSON? {
    let usableChar = char.flatMap { value -> String? in
      guard (1...4).contains(value.count), !value.unicodeScalars.contains(where: { CharacterSet.controlCharacters.contains($0) }) else { return nil }
      return value
    }
    let usableModifiers = modifiers.flatMap { (0...15).contains($0) ? $0 : nil }
    guard usableChar != nil || usableModifiers != nil else { return nil }
    return .object(["char": .optionalString(usableChar), "modifiers": usableModifiers.map { .int($0) } ?? .null])
  }
}

/// CU-148: whether a sheet or alert stands in front, and the approved app whose window said so.
struct SheetRead: Equatable {
  var sheet: Bool
  var bundleId: String
  var pid: pid_t
}

/// What a file panel shows: the folder (a URL the panel reports, rarely present), the name field's text, the folder's
/// display name in the Where / path pop-up, and whether the name field has the keyboard focus (CU-48 A).
struct PanelFields: Equatable {
  var directory: String?
  var fileName: String?
  var shownFolderName: String? = nil
  var nameFieldFocused: Bool? = nil
}

enum PanelPath {
  /// A name typed as a path - starting with '/' or '~' - is that path, not a name in the folder (cu-researcher: the save
  /// panel takes '~/Library/LaunchAgents/x.plist' in its name field, and a leading '/' opens Go to Folder); '..' and
  /// '.' segments are standardised away before the last existing ancestor is resolved.
  static func canonical(directory: String?, fileName: String?, home: String = NSHomeDirectory(), resolve: (String) -> String? = realPath) -> (path: String?, directory: String?) {
    let folder = directory.flatMap { $0.hasPrefix("/") ? resolve($0) : nil }
    guard let name = fileName, !name.isEmpty else { return (nil, folder.map(escaped)) }
    let target: String
    if name.hasPrefix("/") {
      target = name
    } else if name == "~" || name.hasPrefix("~/") {
      target = home + name.dropFirst()
    } else if let folder {
      target = (folder as NSString).appendingPathComponent(name)
    } else {
      return (nil, nil)
    }
    let standard = (target as NSString).standardizingPath
    return (resolvedAsFarAsItExists(standard, resolve: resolve).map(escaped), folder.map(escaped))
  }

  /// The path with its longest existing ancestor resolved (symlinks) and the rest appended as typed.
  static func resolvedAsFarAsItExists(_ path: String, resolve: (String) -> String?) -> String? {
    var head = path
    var tail: [String] = []
    while head != "/" && !head.isEmpty {
      if let real = resolve(head) { return tail.reversed().reduce(real) { ($0 as NSString).appendingPathComponent($1) } }
      tail.append((head as NSString).lastPathComponent)
      head = (head as NSString).deletingLastPathComponent
    }
    return tail.reversed().reduce("/") { ($0 as NSString).appendingPathComponent($1) }
  }

  static func realPath(_ path: String) -> String? {
    guard let resolved = realpath(path, nil) else { return nil }
    defer { free(resolved) }
    return String(cString: resolved)
  }

  static func escaped(_ text: String) -> String {
    var out = ""
    for scalar in text.unicodeScalars {
      if scalar == "\\" { out += "\\\\"; continue }
      switch scalar.properties.generalCategory {
      case .control, .format, .lineSeparator, .paragraphSeparator, .surrogate, .privateUse, .unassigned:
        out += String(format: "\\u{%04X}", scalar.value)
      default:
        out.unicodeScalars.append(scalar)
      }
    }
    return out
  }
}

/// Q-D15 (hit-window.md): for pointer input the owner at a point is the window WindowServer's own mouse hit test names
/// (+[NSWindow windowNumberAtPoint:belowWindowWithWindowNumber:]) - click-through overlays (Typeless, the Dock's and
/// Notification Center's layers, AppKit's drag image) are skipped by WindowServer itself, and a clickable window of
/// another app is named at any alpha. The rules compose; position never selects one.
enum HitWindow {
  /// WindowServer's menu-bar window: one window across the strip (measured), where the Accessibility rule decides.
  static let menuBarLayer = 24

  enum Hit: Equatable {
    /// 0, a number missing from the on-screen list, or the helper's own window: refuse.
    case failClosed
    /// WindowServer's menu-bar window: the approved app's menu titles in, menu extras and other apps out (Accessibility).
    case menuBar
    /// Finder's desktop window (below layer 0): Q-D12 decides a drag's held moves; a press or release is refused.
    case desktop(pid: pid_t)
    /// Any other window: its owner decides (with CU-39's rules for content of another process).
    case window(WindowOwners.Window)
  }

  /// The hit test takes AppKit screen points (origin at the primary display's bottom left); events and the window list
  /// use top-left global points, so y is flipped against the primary display's height.
  static func appKitPoint(_ point: CGPoint, primaryHeight: CGFloat) -> CGPoint {
    CGPoint(x: point.x, y: primaryHeight - point.y)
  }

  static func classify(number: Int, in windows: [WindowOwners.Window], helperPid: pid_t, isWindowServer: (pid_t) -> Bool, finderPid: pid_t?) -> Hit {
    guard number > 0, let window = windows.first(where: { Int($0.number) == number }), window.pid != helperPid else { return .failClosed }
    if window.layer == menuBarLayer, isWindowServer(window.pid) { return .menuBar }
    if window.layer < 0, let finderPid, window.pid == finderPid { return .desktop(pid: window.pid) }
    return .window(window)
  }
}

/// Which display's capture may include the menu bar (CU-51). Accessibility gives the approved front app's menu bar as
/// one strip; the capture blacks out everything in that strip but the app's own items. With "Displays have separate
/// Spaces" every display draws a menu bar, status items and clock included, and a capture of a display that does not
/// hold the strip would show its bar unmasked - so only the display containing the strip includes the menu bar; any
/// other display's bar is left out of the image (black).
enum MenuBarPlan {
  static func include(strip: CGRect, display: CGRect) -> Bool {
    strip.width > 0 && strip.height > 0 && display.insetBy(dx: -0.5, dy: -0.5).contains(strip)
  }
}

/// The held-keys marker (CU-64 G1): a small mode-600 file naming what a hold keeps down, written before the hold
/// waits and removed once everything is up, so a helper killed mid-hold leaves the next one what to release.
enum HeldMarker {
  static var defaultPath: String { (NSHomeDirectory() as NSString).appendingPathComponent(".computer-use/helper/held-keys.json") }

  static func write(_ object: JSON, to path: String) {
    let temporary = path + ".tmp-\(getpid())"
    guard FileManager.default.createFile(atPath: temporary, contents: JSONCoding.line(object), attributes: [.posixPermissions: 0o600]) else { return }
    if rename(temporary, path) != 0 { unlink(temporary) }
  }

  static func remove(_ path: String) { unlink(path) }

  static func read(_ path: String) -> (pid: pid_t?, keys: [UInt16], buttons: [MouseButton], released: Bool)? {
    guard let data = FileManager.default.contents(atPath: path), let object = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return nil }
    let keys = (object["keys"] as? [Any] ?? []).compactMap { ($0 as? NSNumber)?.intValue }.filter { (0...127).contains($0) }.map { UInt16($0) }
    let buttons = (object["buttons"] as? [Any] ?? []).compactMap { ($0 as? String).flatMap(MouseButton.init(rawValue:)) }
    return ((object["pid"] as? NSNumber)?.int32Value, keys, buttons, (object["released"] as? Bool) ?? false)
  }
}

/// CU-203 (physical-confirmation.md): where an observed event came from, and whether it is hardware input. Only an
/// event that is not tagged CUSE, whose source pid is 0 and whose source state is the HID system's counts as hardware;
/// the pid-0 rule holds only if a poster cannot forge it - what the `forged` seam measures.
struct EventSource: Equatable {
  /// `CGEventSourceStateID.hidSystemState.rawValue`.
  static let hidSystemState: Int64 = 1
  var tag: Int64
  var pid: Int64
  var state: Int64

  var isHardware: Bool { tag != HelperIdentity.eventTag && pid == 0 && state == Self.hidSystemState }

  var json: JSON { .object(["pid": .int(Int(pid)), "state": .int(Int(state)), "tagged": .bool(tag == HelperIdentity.eventTag), "hardware": .bool(isHardware)]) }
}

/// CU-203 (physical-confirmation.md): what the confirmation prompt accepts, where it goes and what it says - the pure
/// part, unit-tested; the panel itself is in ConfirmPrompt.swift.
enum ConfirmGate {
  /// Confirm arms this long after the panel shows; a press that began earlier is ignored.
  static let armDelay: TimeInterval = 1.0
  static let maxTimeoutMs = 60_000
  static let maxTaskChars = 60

  /// A click answers only when its press is hardware input that began after arming AND the release completing it is
  /// hardware too (AppKit fires a button on the up, so a synthetic up after the owner's down must not complete it -
  /// cu-researcher). Anything else is ignored, never an answer.
  static func accepts(_ source: EventSource?, downAt: TimeInterval, armedAt: TimeInterval, up: EventSource? = nil, requireUp: Bool = true) -> Bool {
    guard let source, source.isHardware, downAt >= armedAt else { return false }
    guard requireUp else { return true }
    return up?.isHardware == true
  }

  /// A seat name as the roster writes it: lowercase words joined by hyphens, at most 40 characters.
  static func seatValid(_ seat: String) -> Bool {
    seat.range(of: #"^[a-z0-9][a-z0-9-]{0,39}$"#, options: .regularExpression) != nil
  }

  /// The fixed grant sentence, always first; the seat is checked before it gets here.
  static func grantLine(seat: String) -> String {
    "\(seat) wants to post clicks and keys into this session. Confirm lets this one run start now."
  }

  /// The task's words are the seat's: quoted, clipped, control characters and quotes dropped - never the title.
  static func taskLine(_ task: String) -> String {
    let cleaned = String(task.unicodeScalars.filter { !CharacterSet.controlCharacters.contains($0) && $0 != "\"" }.map(Character.init))
      .trimmingCharacters(in: .whitespaces)
    let clipped = cleaned.count > maxTaskChars ? String(cleaned.prefix(maxTaskChars - 1)) + "…" : cleaned
    return "for its run \"\(clipped)\""
  }

  /// The panel's frame (AppKit points): centred on the display, else the upper or lower third - never under the pointer.
  static func frame(visible: CGRect, size: CGSize, pointer: CGPoint) -> CGRect {
    let x = visible.midX - size.width / 2
    let candidates = [visible.midY - size.height / 2, visible.maxY - size.height - 80, visible.minY + 80]
    for y in candidates {
      let rect = CGRect(x: x, y: y, width: size.width, height: size.height)
      if !rect.insetBy(dx: -24, dy: -24).contains(pointer) { return rect }
    }
    return CGRect(x: pointer.x < visible.midX ? visible.maxX - size.width - 40 : visible.minX + 40, y: visible.midY - size.height / 2, width: size.width, height: size.height)
  }
}

/// CU-203: a prompt's outcome, in the interface agreed with the lock (cu-developer-two): `outcome` confirmed, cancelled
/// or timeout; `source` is the answering press's (nil on a timeout); `confirmationId` pairs the lock's record with the helper's log.
struct ConfirmResult {
  var outcome: String
  var source: EventSource?
  var id: String

  var json: JSON {
    // `confirmationId`, not `id`: every reply's `id` is already the request's (the envelope).
    .object(["confirmed": .bool(outcome == "confirmed"), "outcome": .string(outcome), "source": source?.json ?? .null, "confirmationId": .string(id)])
  }
}

/// CU-235 (design note on CU-232): which menu items of the frontmost approved app a key chord fires, judged from what
/// AppKit serves to Accessibility for each item - measured 2026-11-08 (CU-235 part 1): AXMenuItemCmdChar is upper case
/// for every letter and carries no case information; Shift, Option and Control are AXMenuItemCmdModifiers bits 1, 2 and
/// 4, and bit 8 means no Command; a non-character key (Backspace, Escape, Return, F-keys, arrows, Space) also carries
/// AXMenuItemCmdVirtualKey, its kVK code, and AXMenuItemCmdGlyph. Disabled and alternate items are listed like any.
/// Only role, title, key equivalent and enabled are read - never a value.
enum MenuKey {
  /// The chord as the driver would post its key down: the kVK code, the modifiers, and the characters the current
  /// keyboard layout gives that key without and with Shift (Option and Control ignored, as AppKit's
  /// charactersIgnoringModifiers does).
  struct Chord: Equatable {
    var keyCode: Int
    var shift: Bool
    var option: Bool
    var control: Bool
    var command: Bool
    var unshifted: String?
    var shifted: String?

    init(keyCode: Int, flags: UInt64, unshifted: String?, shifted: String?) {
      self.keyCode = keyCode
      shift = flags & 0x0002_0000 != 0
      control = flags & 0x0004_0000 != 0
      option = flags & 0x0008_0000 != 0
      command = flags & 0x0010_0000 != 0
      self.unshifted = unshifted
      self.shifted = shifted
    }
  }

  /// One menu item as Accessibility reports it.
  struct Entry: Equatable {
    var title: String?
    var path: [String]
    var enabled: Bool?
    var cmdChar: String?
    var cmdModifiers: Int?
    var cmdVirtualKey: Int?
    var cmdGlyph: Int?
    /// Under the menu bar's first item, the Apple menu: system shortcuts (Lock Screen, Log Out, Force Quit) that agent
    /// core refuses (cu-developer-one, CU-232 contract point 4).
    var appleMenu: Bool = false
    /// Under a Services submenu (CU-250): a service acts in another app, so agent core refuses it.
    var servicesMenu: Bool = false
    /// Under Finder's Quick Actions (CU-382): an owner-installed workflow may run any script, so agent core asks.
    var quickActions: Bool = false

    /// Whether the item has a key equivalent at all.
    var hasKey: Bool { cmdVirtualKey != nil || !(cmdChar ?? "").isEmpty }
  }

  /// The most items one reply names; more set `truncated`.
  static let maxItems = 8

  /// Whether `chord` fires `entry`'s key equivalent. The modifier sets must be equal - Command present unless bit 8 -
  /// and either the item's virtual key is the chord's key, or its character is the layout's: the unshifted character
  /// with Shift as a modifier, or (for a key whose Shift gives another character, '1' and '!') the shifted character
  /// with Shift used up by it.
  static func fires(_ entry: Entry, _ chord: Chord) -> Bool {
    guard entry.hasKey else { return false }
    let bits = entry.cmdModifiers ?? 0
    let command = bits & 8 == 0, option = bits & 2 != 0, control = bits & 4 != 0, shift = bits & 1 != 0
    guard command == chord.command, option == chord.option, control == chord.control else { return false }
    if let virtualKey = entry.cmdVirtualKey { return virtualKey == chord.keyCode && shift == chord.shift }
    guard let char = entry.cmdChar?.uppercased(), !char.isEmpty else { return false }
    if let base = chord.unshifted?.uppercased(), base == char, shift == chord.shift { return true }
    if chord.shift, !shift, let shifted = chord.shifted?.uppercased(), shifted != chord.unshifted?.uppercased(), shifted == char { return true }
    return false
  }

  /// kVK codes of keys AppKit serves by virtual key (measured: AXMenuItemCmdVirtualKey present): Return, Tab, Space,
  /// Delete, Escape, keypad Enter, Help, Home, Page Up, Forward Delete, End, Page Down, the arrows and F1-F20.
  static let nonCharacterKeys: Set<Int> = [36, 48, 49, 51, 53, 76, 114, 115, 116, 117, 119, 121, 123, 124, 125, 126,
                                           122, 120, 99, 118, 96, 97, 98, 100, 101, 109, 103, 111, 105, 107, 113, 106, 64, 79, 80, 90]

  /// The chord's modifiers as AXMenuItemCmdModifiers bits: Shift 1, Option 2, Control 4, no Command 8.
  static func modifierBits(_ chord: Chord) -> Int {
    (chord.shift ? 1 : 0) | (chord.option ? 2 : 0) | (chord.control ? 4 : 0) | (chord.command ? 0 : 8)
  }

  /// (b): an item with no key character and no virtual key, whose non-zero modifiers equal the chord's - the way
  /// AppKit serves a later duplicate of an earlier item's key equivalent. An item with no key equivalent at all reads
  /// modifiers 0, so a hidden duplicate on Command alone is not told apart (the named blind spot, which (a) narrows).
  static func hiddenDuplicate(_ entry: Entry, _ chord: Chord) -> Bool {
    guard !entry.hasKey, let bits = entry.cmdModifiers, bits != 0 else { return false }
    return bits == modifierBits(chord)
  }

  /// How the read went: the matches (every one, capped), none, or unreadable with a reason.
  enum Read: Equatable {
    case items(bundleId: String, items: [Entry], truncated: Bool, incomplete: Bool)
    case none(bundleId: String, incomplete: Bool)
    case unreadable(String)

    var json: [String: JSON] {
      switch self {
      case .items(let bundleId, let items, let truncated, let incomplete):
        var object: [String: JSON] = ["bundleId": .string(bundleId), "items": .array(items.map(MenuKey.json))]
        if truncated { object["truncated"] = .bool(true) }
        if incomplete { object["incomplete"] = .bool(true) }
        return object
      case .none(let bundleId, let incomplete):
        var object: [String: JSON] = ["none": .bool(true), "bundleId": .string(bundleId)]
        if incomplete { object["incomplete"] = .bool(true) }
        return object
      case .unreadable(let reason):
        return ["unreadable": .bool(true), "reason": .string(reason)]
      }
    }
  }

  /// A printable key character, else nil (a control character or an NS function-key code goes by glyph and virtual key).
  static func printable(_ char: String?) -> String? {
    guard let char, let scalar = char.unicodeScalars.first, char.unicodeScalars.count == 1 else { return nil }
    return scalar.value < 0x21 || scalar.value == 0x7F || (0xF700...0xF8FF).contains(scalar.value) ? nil : char
  }

  /// One matched item on the wire. `keyEquivalent` is CU-154's shape - `char` (printable, else null) and `modifiers`,
  /// AXMenuItemCmdModifiers' raw integer (+1 Shift, +2 Option, +4 Control, +8 no Command) - with `glyph` and
  /// `virtualKey` for a non-character key.
  static func json(_ entry: Entry) -> JSON {
    var key: [String: JSON] = ["char": .optionalString(printable(entry.cmdChar)), "modifiers": .int(entry.cmdModifiers ?? 0)]
    if let glyph = entry.cmdGlyph { key["glyph"] = .int(glyph) }
    if let virtualKey = entry.cmdVirtualKey { key["virtualKey"] = .int(virtualKey) }
    var object: [String: JSON] = ["title": .optionalString(entry.title), "path": .array(entry.path.map { .string($0) }), "keyEquivalent": .object(key),
                                  "enabled": entry.enabled.map { .bool($0) } ?? .null]
    if entry.appleMenu { object["appleMenu"] = .bool(true) }
    if entry.servicesMenu { object["servicesMenu"] = .bool(true) }
    if entry.quickActions { object["quickActions"] = .bool(true) }
    return .object(object)
  }

  /// Whether a node of the menu-bar walk is an empty menu that makes a miss untrustworthy: a top-level menu with no
  /// items yet (depth 2, filled lazily), or a menu-bar item with no menu until it opens (depth 1, built lazily) - never
  /// under the menu bar's first item, the Apple menu (by position).
  static func isEmptyMenu(role: String?, depth: Int, childCount: Int, underApple: Bool) -> Bool {
    guard !underApple, childCount == 0 else { return false }
    return (depth == 2 && role == "AXMenu") || (depth == 1 && role == "AXMenuBarItem")
  }

  /// The matches among `entries`, in menu order. `emptyMenus`: the top-level menus other than the first (the Apple
  /// menu, by position) that had no items to read - filled or built lazily - so a miss cannot be trusted. A chord whose
  /// key the layout gives no character for (an input method without a Unicode layout) cannot be judged against
  /// character items either (cu-verifier, cu-developer-one on #36): a miss is unreadable, a match incomplete.
  ///
  /// Hidden duplicates (cu-developer-one's decision on #36, 8 Nov): AppKit serves a LATER duplicate of an earlier item's
  /// key equivalent with no key character (CU-238's Send Now reads modifiers 2, no character), so it cannot be matched.
  /// (b) a key-less item whose non-zero modifiers equal the chord's is such a duplicate: unreadable. (a) when every
  /// match is disabled, a hidden duplicate on Command alone (modifiers 0, indistinguishable from no key) may be the item
  /// that fires: unreadable. Named residual: an enabled first match on Command alone hiding a later duplicate stays
  /// unseen and is answered as its visible match.
  static func read(bundleId: String, entries: [Entry], emptyMenus: [String], chord: Chord) -> Read {
    if entries.contains(where: { hiddenDuplicate($0, chord) }) { return .unreadable("a hidden duplicate key equivalent") }
    let matches = entries.filter { fires($0, chord) }
    if !matches.isEmpty, matches.allSatisfy({ $0.enabled == false }) { return .unreadable("only disabled items match; a later duplicate may fire") }
    // A non-character key (Backspace, Escape, Return, F-keys, arrows) matches by virtual key; its layout character
    // does not matter (cu-developer-two's seam check on #36: Command-Backspace came back incomplete).
    let layoutUnread = chord.unshifted == nil && !nonCharacterKeys.contains(chord.keyCode)
    if matches.isEmpty {
      if layoutUnread { return .unreadable("the keyboard layout gives no character for this key") }
      return emptyMenus.isEmpty ? .none(bundleId: bundleId, incomplete: false) : .unreadable("a menu had no items to read (filled lazily)")
    }
    return .items(bundleId: bundleId, items: Array(matches.prefix(maxItems)), truncated: matches.count > maxItems, incomplete: !emptyMenus.isEmpty || layoutUnread)
  }

  /// A US ANSI layout for the dry run and the tests (the live helper asks the current layout): kVK code -> (unshifted,
  /// shifted) for letters, digits and the common punctuation.
  static let usLayout: [Int: (String, String)] = {
    var table: [Int: (String, String)] = [:]
    let letters: [(Int, String)] = [(0, "a"), (11, "b"), (8, "c"), (2, "d"), (14, "e"), (3, "f"), (5, "g"), (4, "h"), (34, "i"), (38, "j"), (40, "k"), (37, "l"), (46, "m"),
                                    (45, "n"), (31, "o"), (35, "p"), (12, "q"), (15, "r"), (1, "s"), (17, "t"), (32, "u"), (9, "v"), (13, "w"), (7, "x"), (16, "y"), (6, "z")]
    for (code, letter) in letters { table[code] = (letter, letter.uppercased()) }
    let others: [(Int, String, String)] = [(18, "1", "!"), (19, "2", "@"), (20, "3", "#"), (21, "4", "$"), (23, "5", "%"), (22, "6", "^"), (26, "7", "&"), (28, "8", "*"),
                                           (25, "9", "("), (29, "0", ")"), (27, "-", "_"), (24, "=", "+"), (33, "[", "{"), (30, "]", "}"), (42, "\\", "|"), (41, ";", ":"),
                                           (39, "'", "\""), (43, ",", "<"), (47, ".", ">"), (44, "/", "?"), (50, "`", "~")]
    for (code, plain, shifted) in others { table[code] = (plain, shifted) }
    return table
  }()
}

/// CU-250: whether a submenu is the Services menu, so a clicked item under it (an owner-installed service included) is
/// refused by policy. Measured 8 Nov in process: the Services item and its submenu carry no distinguishing
/// Accessibility attribute; their titles are AppKit's own localized strings (Services.loctable: 'Services', 'Services
/// Settings…', 'No Services Apply'). So the item counts by its title, or by a marker item AppKit always puts in its
/// submenu, in the current language (read from AppKit) or in English.
struct ServicesMenu: Equatable {
  var titles: Set<String>
  var markers: Set<String>

  static let english = ServicesMenu(titles: ["Services"], markers: ["Services Settings\u{2026}", "Services Settings...", "No Services Apply"])

  /// The current language's strings from AppKit's own table, beside the English ones.
  static let current: ServicesMenu = {
    var menu = english
    if let appKit = Bundle(identifier: "com.apple.AppKit") {
      let read = { (key: String) -> String? in
        let value = appKit.localizedString(forKey: key, value: "\u{1}", table: "Services")
        return value == "\u{1}" || value.isEmpty ? nil : value
      }
      if let title = read("Services") { menu.titles.insert(title) }
      for key in ["Services Settings\u{2026}", "No Services Apply"] { if let marker = read(key) { menu.markers.insert(marker) } }
    }
    return menu
  }()

  /// A submenu held by an item titled `itemTitle`, whose own items are titled `childTitles`.
  func isServices(itemTitle: String?, childTitles: [String]) -> Bool {
    if let itemTitle, titles.contains(itemTitle) { return true }
    return childTitles.contains { markers.contains($0) }
  }
}

/// CU-387 (fix a, cu-coordinator 01:37Z): a hit on a file row's text, icon or cell child carries no AXFilename/AXURL of
/// its own - AppKit serves those on the row or cell - so the hit element lends the nearest file-bearing ancestor's
/// values. The walk reads at most 4 levels, never past a window, and stops at the first row or cell, so a sidebar's or a
/// list's container never lends its URL to an unrelated child. Controls keep their own (an info button in a row is no
/// file).
enum FileAncestor {
  struct Level: Equatable {
    var role: String?
    var filename: String?
    var url: String?
  }
  static let maxLevels = 4
  /// The roles that take a file from an ancestor: a row's content, not a control.
  static let lendingRoles: Set<String> = ["AXStaticText", "AXImage", "AXCell", "AXGroup", "AXTextField", "AXUnknown"]
  static let stopRoles: Set<String> = ["AXRow", "AXCell", "AXOutlineRow"]

  /// `levels`: the ancestors nearest first. Nil when none within the bounds carries a filename or a url.
  static func pick(_ levels: [Level]) -> Level? {
    for level in levels.prefix(maxLevels) {
      if level.role == "AXWindow" || level.role == "AXApplication" { return nil }
      if level.filename != nil || level.url != nil { return level }
      if let role = level.role, stopRoles.contains(role) { return nil }
    }
    return nil
  }
}

/// CU-409 (the desktop half of CU-402/CU-405's formContext; cu-developer-two's chrome page-scripts rules on the AX
/// tree): a pressed button is judged with the choices beside it - an exchange's bare 'Sell' or 'Long' next to an asset
/// pop-up and an amount field. Structural and bounded: the nearest ancestor within 3 levels that is a form landmark, a
/// sheet or dialog that lends, or a group that lends and holds a pop-up or combo box; at most 3 selected texts of 24
/// characters, and whether an amount-shaped entry is present - an entry's label words only, never its value.
enum FormContext {
  static let maxLevels = 3
  static let maxScan = 60
  static let maxOptions = 3
  static let maxOptionLength = 24
  /// cu-researcher 10:35Z (describe()'s cost on a busy window): the whole walk's time budget; past it a scan stops as
  /// truncated (never lends), so a slow app costs at most this much more per button described.
  static let budgetSeconds = 0.08
  /// CU-405: the trade verbs a panel's other buttons may carry, and the order-panel helpers that never void it.
  static let tradeVerb = #"^(?:buy|sell|swap|convert|trade|deposit|withdraw|transfer)(?:\s|$)"#
  static let neutralVerb = #"^(?:max|min|half|all|\d{1,3}\s?%|limit|market|stop(?:[\s-]limit)?|oco)$"#
  static let amountWords = #"amount|qty|quantity|price|total|sum"#
  /// Where the walk stops without lending: past these nothing belongs to the button's form. (A window is read, then
  /// ends the walk: AppKit's plain container views are no AX elements, so a native panel's controls are often the
  /// window's own children.)
  static let stopRoles: Set<String> = ["AXWebArea", "AXApplication", "AXMenuBar", "AXMenu"]
  /// The submit-like controls of a container (a pop-up, check box or radio is a choice, not a submit).
  static let submitRoles: Set<String> = ["AXButton"]
  static let windowButtonSubroles: Set<String> = ["AXCloseButton", "AXMinimizeButton", "AXZoomButton", "AXFullScreenButton"]
  static let selectRoles: Set<String> = ["AXPopUpButton", "AXComboBox"]

  enum Kind: Equatable { case trade, neutral, other }

  /// A submit-like control's words: a trade verb, a neutral helper (or an unlabelled icon button - CU-405's fail-closed
  /// reading, as one symbol or arrow), or anything else.
  static func kind(_ verb: String?) -> Kind {
    let words = (verb ?? "").split(whereSeparator: { $0.isWhitespace }).joined(separator: " ")
    if words.count <= 30, words.range(of: tradeVerb, options: [.regularExpression, .caseInsensitive]) != nil { return .trade }
    if words.isEmpty { return .neutral }
    if words.count <= 2, !words.unicodeScalars.contains(where: { CharacterSet.letters.contains($0) || CharacterSet.decimalDigits.contains($0) }) { return .neutral }
    return words.range(of: neutralVerb, options: [.regularExpression, .caseInsensitive]) != nil ? .neutral : .other
  }

  /// cu-coordinator 10:35Z (#510 F1): a combo box's selected text is its AXValue only when it is not editable, or when
  /// the value equals one of its list items exactly - an editable combo's free text (a symbol search) is typed text, a
  /// field's value, and gives nothing.
  static func comboText(value: String?, editable: Bool, items: [String]) -> String? {
    guard let value else { return nil }
    if !editable { return value }
    return items.contains(value) ? value : nil
  }

  /// A container lends its choices when it holds exactly the pressed control, or only trade verbs and neutral helpers.
  static func lends(submitVerbs: [String?]) -> Bool {
    if submitVerbs.count == 1 { return true }
    let kinds = submitVerbs.map(kind)
    return kinds.contains(.trade) && !kinds.contains(.other)
  }

  /// One candidate container as the walk read it.
  struct Container: Equatable {
    var role: String?
    var subrole: String?
    var submitVerbs: [String?]
    var selected: [String?]
    var entryLabels: [[String?]]
    var truncated: Bool
  }

  enum Outcome: Equatable { case form, next, stop }

  /// What the walk does at `container`: a stop role ends it; a form landmark is the form; a sheet or dialog window is
  /// the form when it lends; any other window, and any group, is the form when it lends and holds a pop-up or combo box
  /// - and the walk ends at a sheet or window either way. A scan cut short by the bound never lends (it may have missed
  /// a second submit).
  static func outcome(_ container: Container) -> Outcome {
    if let role = container.role, stopRoles.contains(role) { return .stop }
    if container.truncated { return container.subrole == "AXLandmarkForm" || ["AXSheet", "AXWindow"].contains(container.role ?? "") ? .stop : .next }
    if container.subrole == "AXLandmarkForm" { return .form }
    let lendsHere = lends(submitVerbs: container.submitVerbs)
    let dialog = container.role == "AXSheet" || (container.role == "AXWindow" && ["AXDialog", "AXSystemDialog"].contains(container.subrole ?? ""))
    if dialog { return lendsHere ? .form : .stop }
    if container.role == "AXWindow" { return lendsHere && !container.selected.isEmpty ? .form : .stop }
    return lendsHere && !container.selected.isEmpty ? .form : .next
  }

  /// The JSON a form gives: its selected texts (at most 3 of at most 24 characters, empty ones skipped) and whether an
  /// entry's label words name an amount. Nil when it has neither.
  static func shape(_ container: Container) -> JSON? {
    let options = container.selected.compactMap { text -> String? in
      let words = (text ?? "").split(whereSeparator: { $0.isWhitespace }).joined(separator: " ")
      return words.isEmpty || words.count > maxOptionLength ? nil : words
    }.prefix(maxOptions)
    let amountEntry = container.entryLabels.contains { labels in
      labels.contains { ($0 ?? "").range(of: amountWords, options: [.regularExpression, .caseInsensitive]) != nil }
    }
    guard !options.isEmpty || amountEntry else { return nil }
    return .object(["options": .array(options.map { .string($0) }), "amountEntry": .bool(amountEntry)])
  }

  /// `containers`: the button's ancestors, nearest first, as read. The first that is a form gives the shape.
  static func pick(_ containers: [Container]) -> JSON? {
    for container in containers.prefix(maxLevels) {
      switch outcome(container) {
      case .form: return shape(container)
      case .stop: return nil
      case .next: continue
      }
    }
    return nil
  }
}

/// CU-392 (helper half, design 0.1 OK'd 01:33Z): where a drop in Finder sends a file - 'airdrop', 'shared' or 'server' -
/// from Finder's own strings (Finder.app's LocalizableMerged: TL35 'AirDrop'; SD11.4 and CS197 'Shared'; FF22.1 and
/// NE85.2.5 'Network'), current language beside English. The raw title never leaves the helper; only the value does.
struct DropDestination: Equatable {
  var airdrop: Set<String>
  var shared: Set<String>
  var server: Set<String>

  static let english = DropDestination(airdrop: ["AirDrop"], shared: ["Shared"], server: ["Network"])
  static let current: DropDestination = {
    var table = english
    if let finder = Bundle(path: "/System/Library/CoreServices/Finder.app") {
      let read = { (key: String) -> String? in
        let value = finder.localizedString(forKey: key, value: "\u{1}", table: "LocalizableMerged")
        return value == "\u{1}" || value.isEmpty ? nil : value
      }
      if let v = read("TL35") { table.airdrop.insert(v) }
      for key in ["SD11.4", "CS197"] { if let v = read(key) { table.shared.insert(v) } }
      for key in ["FF22.1", "NE85.2.5"] { if let v = read(key) { table.server.insert(v) } }
    }
    return table
  }()

  /// The value for a title (a Finder window's, or a sidebar row's), nil for anything else.
  func of(_ title: String?) -> String? {
    guard let title = title?.trimmingCharacters(in: .whitespacesAndNewlines), !title.isEmpty else { return nil }
    if airdrop.contains(title) { return "airdrop" }
    if shared.contains(title) { return "shared" }
    if server.contains(title) { return "server" }
    return nil
  }

  /// Finder only: its window's title first (every tile in the AirDrop window, every host in the Network browser), else
  /// the element's own sidebar-row title - the row, its cell or its text - inside an outline.
  func of(inFinder: Bool, windowTitle: String?, rowTitle: String?, inOutline: Bool) -> String? {
    guard inFinder else { return nil }
    if let value = of(windowTitle) { return value }
    return inOutline ? of(rowTitle) : nil
  }
}

/// CU-382: Finder's Quick Actions - a submenu (and the preview pane's button row) listing the owner's Automator and
/// Shortcuts workflows, which can run any script outside the approved app, as a service does. No AX attribute tells it
/// apart, so it counts by Finder's own strings (Finder.app's LocalizableMerged table: N270 and QK1 'Quick Actions',
/// N274 'Customize…' - the submenu's last item, QK8 'More…' - the pane's last button), read for the current language
/// beside the English ones. Structure first: a Finder submenu whose last item is the marker. Title second: a submenu
/// or a button group named 'Quick Actions' in any app (the named over-mark).
struct QuickActionsMenu: Equatable {
  var titles: Set<String>
  var markers: Set<String>
  var exempt: Set<String>

  static let finderBundleId = "com.apple.finder"
  static let english = QuickActionsMenu(titles: ["Quick Actions"], markers: ["Customize\u{2026}", "Customize..."],
                                        exempt: ["Customize\u{2026}", "Customize...", "More\u{2026}", "More..."])

  static let current: QuickActionsMenu = {
    var menu = english
    if let finder = Bundle(path: "/System/Library/CoreServices/Finder.app") {
      let read = { (key: String) -> String? in
        let value = finder.localizedString(forKey: key, value: "\u{1}", table: "LocalizableMerged")
        return value == "\u{1}" || value.isEmpty ? nil : value
      }
      for key in ["N270", "QK1"] { if let title = read(key) { menu.titles.insert(title) } }
      if let marker = read("N274") { menu.markers.insert(marker); menu.exempt.insert(marker) }
      if let more = read("QK8") { menu.exempt.insert(more) }
    }
    return menu
  }()

  /// A submenu held by an item titled `itemTitle`, whose own items are `childTitles` (in order), in Finder or not.
  func isQuickActions(itemTitle: String?, childTitles: [String], inFinder: Bool) -> Bool {
    if inFinder, let last = childTitles.last, markers.contains(last) { return true }
    if let itemTitle, titles.contains(itemTitle) { return true }
    return false
  }

  /// 'Customize…' and 'More…' open Extensions settings (System Settings, excluded) - never marked themselves.
  func isExempt(_ title: String?) -> Bool { title.map { exempt.contains($0) } ?? false }
}

extension MenuKey {
  /// CU-250: marks every entry from `start` on as under a Services submenu when the submenu holding them - held by an
  /// item titled `holderTitle`, its direct items at path depth `depth` - is the Services menu.
  static func markServices(_ entries: inout [Entry], from start: Int, holderTitle: String?, depth: Int, services: ServicesMenu) {
    guard start < entries.count, holderTitle != nil else { return }
    let direct = entries[start...].filter { $0.path.count == depth }.compactMap { $0.title }
    guard services.isServices(itemTitle: holderTitle, childTitles: direct) else { return }
    for index in start..<entries.count { entries[index].servicesMenu = true }
  }

  /// CU-382: marks every entry from `start` on as under Finder's Quick Actions when the submenu holding them is one
  /// (QuickActionsMenu: its last direct item the marker in Finder, or its holder's title) - its 'Customize…' and
  /// 'More…' items excepted. So a chord bound to a Quick Action is read as one (boundMenuItem.quickActions).
  static func markQuickActions(_ entries: inout [Entry], from start: Int, holderTitle: String?, depth: Int, quick: QuickActionsMenu, inFinder: Bool) {
    guard start < entries.count, holderTitle != nil else { return }
    let direct = entries[start...].filter { $0.path.count == depth }.compactMap { $0.title }
    guard quick.isQuickActions(itemTitle: holderTitle, childTitles: direct, inFinder: inFinder) else { return }
    for index in start..<entries.count where !quick.isExempt(entries[index].title) { entries[index].quickActions = true }
  }
}

/// CU-250: where a clicked menu item sits - the titles from the menu bar (or a context menu's top) down to the item, and
/// whether any submenu on the way is the Services menu. Names only, at most `maxDepth` levels.
struct MenuContext: Equatable {
  var path: [String]
  var servicesMenu: Bool
  /// CU-382: a submenu on the way is Finder's Quick Actions (QuickActionsMenu), the item itself not its 'Customize…'.
  var quickActions: Bool = false
  /// CU-382: a read on the walk up failed, so the path may stop short of a Services or Quick Actions level - policy asks.
  var unread: Bool = false
  /// CU-398: the item sits under the menu bar's first item, the Apple menu (Restart..., Shut Down..., Log Out...) - the
  /// same structural rule as the menu-key walk's appleMenu, so no title is matched and a localised menu is covered.
  var appleMenu: Bool = false

  static let maxDepth = 10

  /// One level above an item, nearest first: the title of the item holding that submenu (nil for the menu bar or a
  /// context menu's top) and the titles of the submenu's items.
  struct Level: Equatable {
    var holderTitle: String?
    var childTitles: [String]
  }

  static func of(itemTitle: String?, levels: [Level], services: ServicesMenu = .current, quick: QuickActionsMenu = .current,
                 inFinder: Bool = false, unread: Bool = false, underAppleMenu: Bool = false) -> MenuContext {
    let capped = Array(levels.prefix(maxDepth))
    let holders = capped.compactMap { $0.holderTitle }
    let flagged = capped.contains { level in level.holderTitle != nil && services.isServices(itemTitle: level.holderTitle, childTitles: level.childTitles) }
    let quickLevel = capped.contains { level in level.holderTitle != nil && quick.isQuickActions(itemTitle: level.holderTitle, childTitles: level.childTitles, inFinder: inFinder) }
    return MenuContext(path: holders.reversed() + [itemTitle ?? ""], servicesMenu: flagged, quickActions: quickLevel && !quick.isExempt(itemTitle), unread: unread, appleMenu: underAppleMenu)
  }

  var json: [String: JSON] {
    var object: [String: JSON] = ["menuPath": .array(path.map { .string($0) })]
    if servicesMenu { object["servicesMenu"] = .bool(true) }
    if quickActions { object["quickActions"] = .bool(true) }
    if unread { object["menuContextUnread"] = .bool(true) }
    if appleMenu { object["appleMenu"] = .bool(true) }
    return object
  }
}

/// CU-262 (helper half of CU-252): the selected items of the frontmost approved app's focused collection, by name and
/// kind only - so agent core can ask before Open launches a selected script or app. Accessibility only: no path leaves
/// the helper, and no URL resource value is read (a file-system call on a file in a protected folder risks a TCC
/// prompt in the owner's name, D-024).
enum SelectedItems {
  static let maxItems = 32
  /// The focused roles that hold a selection: list and column views (rows), plain lists and icon views (children), and
  /// a column browser (its last column).
  static let collectionRoles: Set<String> = ["AXOutline", "AXTable", "AXList", "AXGroup", "AXBrowser"]

  struct Raw: Equatable {
    var filename: String?
    var url: String?
    /// A label (AXTitle or AXDescription) - never an AXValue, which can be the owner's content.
    var text: String?
  }

  struct Item: Equatable {
    var name: String
    var kind: String
  }

  enum Read: Equatable {
    case items(bundleId: String, items: [Item], truncated: Bool)
    case none(bundleId: String)
    case notCollection(bundleId: String)
    case unreadable(String)

    var json: [String: JSON] {
      switch self {
      case .items(let bundleId, let items, let truncated):
        var object: [String: JSON] = ["bundleId": .string(bundleId), "items": .array(items.map { .object(["name": .string($0.name), "kind": .string($0.kind)]) })]
        if truncated { object["truncated"] = .bool(true) }
        return object
      case .none(let bundleId): return ["none": .bool(true), "bundleId": .string(bundleId)]
      case .notCollection(let bundleId): return ["notCollection": .bool(true), "bundleId": .string(bundleId)]
      case .unreadable(let reason): return ["unreadable": .bool(true), "reason": .string(reason)]
      }
    }
  }

  /// 'folder' for a file URL with a trailing slash (a folder or a package), 'file' for any other file URL, 'unknown'
  /// without one - from the string alone.
  static func kind(url: String?) -> String {
    guard let url, url.hasPrefix("file://") else { return "unknown" }
    return url.hasSuffix("/") ? "folder" : "file"
  }

  /// The item's name: AXFilename, else the file URL's last component (percent-decoded, parsed as a string), else its
  /// label. No name: the read is unreadable (agent core asks), never a value in its place.
  static func name(_ raw: Raw) -> String? {
    if let filename = raw.filename, !filename.isEmpty { return filename }
    if let url = raw.url, url.hasPrefix("file://"), let parsed = URL(string: url) {
      let leaf = parsed.lastPathComponent
      if !leaf.isEmpty, leaf != "/" { return leaf }
    }
    if let text = raw.text, !text.isEmpty { return text }
    return nil
  }

  /// `selection` nil: the selection could not be read.
  static func read(bundleId: String, focusedRole: String?, selection: [Raw]?) -> Read {
    guard let role = focusedRole, collectionRoles.contains(role) else { return .notCollection(bundleId: bundleId) }
    guard let selection else { return .unreadable("the selection could not be read") }
    if selection.isEmpty { return .none(bundleId: bundleId) }
    var items: [Item] = []
    for raw in selection.prefix(maxItems) {
      guard let name = name(raw) else { return .unreadable("a selected item has no name") }
      items.append(Item(name: name, kind: kind(url: raw.url)))
    }
    return .items(bundleId: bundleId, items: items, truncated: selection.count > maxItems)
  }
}

extension Grants {
  /// CU-240: the one grant a gated request needs - a single TCC preflight, not all four.
  static func preflight(_ name: String) -> Bool {
    switch name {
    case "screen": return CGPreflightScreenCaptureAccess()
    case "accessibility": return AXIsProcessTrusted()
    case "input": return AXIsProcessTrusted() && CGPreflightPostEventAccess()
    case "postEvents": return CGPreflightPostEventAccess()
    case "listenEvents": return CGPreflightListenEventAccess()
    default: return false
    }
  }

  /// Each grant true if either reading says so.
  func union(_ other: Grants) -> Grants {
    Grants(screen: screen || other.screen, accessibility: accessibility || other.accessibility,
           postEvents: postEvents || other.postEvents, listenEvents: listenEvents || other.listenEvents)
  }
}

/// CU-240: under load a TCC preflight can read false for a grant the helper holds, refusing a capture or input
/// mid-run. A false is re-read before a refusal - but only for a grant that read true earlier in this run, so a grant
/// never given is refused at once, and a real revocation still refuses within about 300 ms. Preflights only: nothing
/// here can prompt (D-024).
enum GrantRecheck {
  static let attempts = 3
  static let interval: TimeInterval = 0.1

  struct Outcome: Equatable {
    var granted: Bool
    var wasGranted: Bool
    var rechecks: Int
  }

  static func check(seenTrue: Bool, read: () -> Bool, sleep: (TimeInterval) -> Void) -> Outcome {
    if read() { return Outcome(granted: true, wasGranted: true, rechecks: 0) }
    guard seenTrue else { return Outcome(granted: false, wasGranted: false, rechecks: 0) }
    for attempt in 1...attempts {
      sleep(interval)
      if read() { return Outcome(granted: true, wasGranted: true, rechecks: attempt) }
    }
    return Outcome(granted: false, wasGranted: true, rechecks: attempts)
  }

  /// At launch and in the hello there is no earlier reading: when some grant reads true but Screen Recording or
  /// Accessibility reads false, those are re-read up to `attempts` times (a helper with no grant at all is not slowed).
  static func settled(read: () -> Grants, sleep: (TimeInterval) -> Void) -> Grants {
    var grants = read()
    guard grants.any else { return grants }
    var attempt = 0
    while (!grants.screen || !grants.accessibility), attempt < attempts {
      attempt += 1
      sleep(interval)
      grants = grants.union(read())
    }
    return grants
  }

  /// CU-303: the grants a serving start reads. A start that cannot hold a grant (`--dry-run` or `--simulate-ungranted`:
  /// the boundary never applies and its capabilities are the dry-run world or forced off) takes `.none` and asks TCC
  /// nothing - a test suite's burst of such starts ran tccd out of file descriptors (EMFILE), and the next live start
  /// read every grant false.
  static func atStart(mayHoldGrants: Bool, read: () -> Grants, sleep: (TimeInterval) -> Void) -> Grants {
    mayHoldGrants ? settled(read: read, sleep: sleep) : .none
  }
}
