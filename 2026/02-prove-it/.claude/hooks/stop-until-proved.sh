#!/usr/bin/env bash
# Claude Code Stop hook: when Claude tries to finish, run prove-it.sh.
# If it fails, block the stop and hand the failures back so Claude keeps working.
# Gives up after MAX_TRIES so a broken check can't loop forever.
MAX_TRIES="${PROVE_IT_MAX_TRIES:-5}"
input="$(cat)"
session="$(printf '%s' "$input" | sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')"
counter="${TMPDIR:-/tmp}/prove-it-${session:-default}"
tries=$(( $(cat "$counter" 2>/dev/null || echo 0) + 1 ))
echo "$tries" > "$counter"

if out="$(./prove-it.sh 2>&1)"; then
  rm -f "$counter"
  exit 0
fi

if [ "$tries" -ge "$MAX_TRIES" ]; then
  echo "prove-it.sh still failing after $tries tries. Stopping so a human can look." >&2
  rm -f "$counter"
  exit 0
fi

# Exit 2 blocks the stop; stderr goes back to Claude.
printf 'You are not done. prove-it.sh failed:\n%s\n' "$(printf '%s' "$out" | tail -n 60)" >&2
exit 2
