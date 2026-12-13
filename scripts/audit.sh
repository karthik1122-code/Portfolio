#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
roots=()
for d in src app; do
  if [[ -d $d ]]; then roots+=("$d"); fi
done
(( ${#roots[@]} )) || exit 0
failed=0
scan() {
  grep -rnI --include='*.js' --include='*.jsx' --include='*.ts' --include='*.tsx' --include='*.mjs' --include='*.css' --include='*.scss' --include='*.json' --include='*.mdx' "$@" "${roots[@]}"
}
if scan -E 'from-purple|to-purple|from-pink|via-purple|shadow-(lg|xl|2xl)|Lorem ipsum|TODO:|FIXME:|console[.]log[[:space:]]*[(]'; then
  failed=1
else
  [[ $? == 1 ]] || exit 2
fi
# All sections are already present in this repository.
for key in 'Karthik Uppari' DocuMind AgentGate evalkit TinyGPT upparikarthik505@gmail.com; do
  if ! scan -F "$key" >/dev/null; then
    printf '%s:1: missing %s\n' "${roots[0]}" "$key"
    failed=1
  fi
done
exit "$failed"
