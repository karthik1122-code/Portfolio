#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
branch=feat/cobalt-chrome-v1
if git show-ref --verify --quiet "refs/heads/$branch"; then
  git switch "$branch"
else
  git switch -c "$branch"
fi
if ! curl -fs --max-time 30 http://localhost:3000/ >/dev/null; then
  echo 'STATUS: BLOCKED: Run npm run dev in Terminal 1 on port 3000 first.' >&2
  exit 1
fi
reply=$(mktemp)
trap 'rm -f "$reply"' EXIT
for i in {1..6}; do
  task=$(awk '/^- \[ \] /{print;exit}' TASKS.md)
  if [[ -z $task ]]; then echo 'STATUS: COMPLETE'; exit 0; fi
  [[ $task =~ \[effort:(medium|high)\] ]] || { echo 'STATUS: BLOCKED: Invalid effort'; exit 1; }
  EFFORT=${BASH_REMATCH[1]}
  : > "$reply"
  codex exec --sandbox workspace-write -c model_reasoning_effort="$EFFORT" --output-last-message "$reply" "$(cat PROMPT.md)" || {
    echo 'STATUS: BLOCKED: Codex execution failed' >&2
    exit 1
  }
  if grep -q '^STATUS: BLOCKED' "$reply"; then exit 1; fi
  if grep -q '^STATUS: COMPLETE' "$reply"; then exit 0; fi
  if grep -Fqx -- "$task" TASKS.md; then echo 'STATUS: BLOCKED: Task still unchecked'; exit 1; fi
done
if grep -q '^- \[ \] ' TASKS.md; then echo 'STATUS: BLOCKED: Loop limit'; exit 1; fi
echo 'STATUS: COMPLETE'
