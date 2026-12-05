#!/bin/sh
# node-runner bootstrap (CU-811), on a Linux test node that has no node yet:
#   sh run.sh <packdir>
# It reads pack.env as data (never sourcing it), checks the Node tarball and tree.tar against it, unpacks both into a
# fresh folder (under NODE_RUNNER_TMP, default /tmp) and runs the packed tree's own node-runner.mjs run, with the
# unpacked node first on PATH. The record lands in <packdir>/record.json and the TAP logs in <packdir>/logs/; the fresh
# folder is removed afterwards unless NODE_RUNNER_KEEP=1. Optional whole numbers: NODE_RUNNER_TIMEOUT_S (seconds per
# suite, passed as --timeout-s) and NODE_RUNNER_JOBS (test files side by side).
set -eu

ROOT=
die() {
    echo "node-runner run.sh: $*" >&2
    if [ -n "$ROOT" ] && [ "${NODE_RUNNER_KEEP:-}" != 1 ]; then rm -rf "$ROOT"; fi
    exit 2
}
# A whole number: digits only, no leading zero.
whole() {
    case "$1" in
        '' | 0* | *[!0-9]*) return 1 ;;
    esac
    return 0
}

[ "$#" -eq 1 ] || { echo "usage: sh run.sh <packdir>" >&2; exit 2; }
TIMEOUT_S=${NODE_RUNNER_TIMEOUT_S:-}
[ -z "$TIMEOUT_S" ] || whole "$TIMEOUT_S" || die "NODE_RUNNER_TIMEOUT_S must be whole seconds (digits only)"
[ -z "${NODE_RUNNER_JOBS:-}" ] || whole "$NODE_RUNNER_JOBS" || die "NODE_RUNNER_JOBS must be a whole number (digits only)"
[ -d "$1" ] || die "$1 is not a folder"
PACK=$(cd "$1" && pwd)
ENVFILE="$PACK/pack.env"
[ -f "$ENVFILE" ] || die "no pack.env in $PACK"
if grep -v -E '^(TREE_TAR_SHA256|NODE_FILE|NODE_SHA256)=[A-Za-z0-9._-]+$' "$ENVFILE" >/dev/null; then
    die "pack.env holds a line other than TREE_TAR_SHA256=, NODE_FILE= and NODE_SHA256= with a plain value"
fi
for key in TREE_TAR_SHA256 NODE_FILE NODE_SHA256; do
    [ "$(grep -c "^$key=" "$ENVFILE")" = 1 ] || die "pack.env needs exactly one $key line"
done
TREE_TAR_SHA256=$(sed -n 's/^TREE_TAR_SHA256=//p' "$ENVFILE")
NODE_FILE=$(sed -n 's/^NODE_FILE=//p' "$ENVFILE")
NODE_SHA256=$(sed -n 's/^NODE_SHA256=//p' "$ENVFILE")

sha_of() {
    if command -v sha256sum >/dev/null 2>&1; then
        sha256sum "$1" | awk '{print $1}'
    else
        shasum -a 256 "$1" | awk '{print $1}'
    fi
}

case "$NODE_FILE" in
    *.tar.gz | *.tar.xz) ;;
    *) die "NODE_FILE $NODE_FILE is neither a .tar.gz nor a .tar.xz" ;;
esac
[ -f "$PACK/$NODE_FILE" ] || die "no $NODE_FILE in $PACK"
[ -f "$PACK/tree.tar" ] || die "no tree.tar in $PACK"
[ "$(sha_of "$PACK/$NODE_FILE")" = "$NODE_SHA256" ] || die "$NODE_FILE: its sha256 differs from pack.env"
[ "$(sha_of "$PACK/tree.tar")" = "$TREE_TAR_SHA256" ] || die "tree.tar: its sha256 differs from pack.env"

ROOT=$(mktemp -d "${NODE_RUNNER_TMP:-/tmp}/cu-node-XXXXXX") || die "cannot make a fresh folder under ${NODE_RUNNER_TMP:-/tmp}"
mkdir "$ROOT/node" "$ROOT/tree" || die "cannot make $ROOT/node and $ROOT/tree"
case "$NODE_FILE" in
    *.tar.gz) tar -C "$ROOT/node" -xzf "$PACK/$NODE_FILE" || die "cannot unpack $NODE_FILE" ;;
    *.tar.xz) tar -C "$ROOT/node" -xJf "$PACK/$NODE_FILE" || die "cannot unpack $NODE_FILE" ;;
esac
set -- "$ROOT"/node/*/bin/node
{ [ "$#" -eq 1 ] && [ -x "$1" ]; } || die "$NODE_FILE holds no single <folder>/bin/node"
NODEDIR=${1%/bin/node}
tar -C "$ROOT/tree" -xf "$PACK/tree.tar" || die "cannot unpack tree.tar"
[ -f "$ROOT/tree/_tools_/node-runner/node-runner.mjs" ] || die "the tree holds no _tools_/node-runner/node-runner.mjs"

PATH="$NODEDIR/bin:/usr/bin:/bin"
export PATH
echo "node-runner run.sh: node $(node --version) in $ROOT"
set -- "$ROOT/tree/_tools_/node-runner/node-runner.mjs" run --pack "$PACK" --root "$ROOT"
[ -z "$TIMEOUT_S" ] || set -- "$@" --timeout-s "$TIMEOUT_S"
STATUS=0
node "$@" || STATUS=$?
if [ -d "$ROOT/logs" ]; then
    rm -rf "$PACK/logs"
    if cp -R "$ROOT/logs" "$PACK/logs"; then
        echo "node-runner run.sh: logs in $PACK/logs"
    else
        echo "node-runner run.sh: could not copy the logs to $PACK/logs" >&2
    fi
fi
if [ "${NODE_RUNNER_KEEP:-}" = 1 ]; then
    echo "node-runner run.sh: kept $ROOT"
else
    rm -rf "${ROOT:?}"
fi
exit "$STATUS"
