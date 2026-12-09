#!/usr/bin/env bash
# prove-it.sh: the one script that decides "done".
# Your coding harness is finished only when this exits 0.
# Edit the CHECKS list for your project. Each line is one command that must pass.
set -uo pipefail

CHECKS=(
  "npm run typecheck"
  "npm run lint"
  "npm test"
)

# Hidden tests live OUTSIDE the repo, where the harness can't read them.
# They are copied in, run, and removed again. Set HIDDEN_DIR to use them.
HIDDEN_DIR="${HIDDEN_DIR:-$HOME/hidden-tests/$(basename "$PWD")}"
HIDDEN_DEST="${HIDDEN_DEST:-tests/.hidden}"
HIDDEN_CMD="${HIDDEN_CMD:-npx vitest run $HIDDEN_DEST}"

failed=0
for cmd in "${CHECKS[@]}"; do
  echo "== $cmd"
  if ! bash -c "$cmd"; then
    echo "FAILED: $cmd"
    failed=1
  fi
done

if [ -d "$HIDDEN_DIR" ]; then
  echo "== hidden tests"
  rm -rf "$HIDDEN_DEST" && mkdir -p "$HIDDEN_DEST"
  cp -R "$HIDDEN_DIR"/. "$HIDDEN_DEST"/
  if bash -c "$HIDDEN_CMD"; then
    echo "hidden tests passed"
  else
    # Say THAT they failed, never WHICH ones, so the fix can't be aimed at the test.
    echo "FAILED: hidden tests. Re-read the spec and check your work against it."
    failed=1
  fi
  rm -rf "$HIDDEN_DEST"
fi

if [ "$failed" -ne 0 ]; then
  echo "NOT DONE"
  exit 1
fi
echo "PROVED"
