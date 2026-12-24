#!/usr/bin/env bash
# Checks that the repo is clean enough to hand over.
# A hook runs it after every tool that can change files (.claude/settings.json).
# To run it by hand: scripts/check-repo.sh

cd "$(dirname "$0")/.." || exit 2
found=0

# Prints a heading and the matching lines, if there are any.
report() {
  if [ -n "$2" ]; then
    printf '%s\n%s\n\n' "$1" "$2" >&2
    found=1
  fi
}

# Searches the files git would commit. Skips this script, which contains the patterns.
search() {
  local options=$1 pattern=$2
  shift 2
  git grep --untracked -nI "$options" "$pattern" -- "$@" ':!scripts/check-repo.sh'
}

report 'Files that do not belong in the repo:' "$(
  git ls-files --cached --others --exclude-standard |
    grep -E '(^|/)(\.env(\..+)?|\.auth/.*|\.DS_Store|.*\.(log|tmp|bak|orig|rej|swp))$' |
    grep -vE '(^|/)\.env\.example$'
)"

report 'Unfinished work or merge leftovers:' "$(
  search -wE '(TODO|FIXME|XXX|HACK)'
  search -E '^(<<<<<<<|>>>>>>>) '
)"

report 'Paths from a local machine:' "$(
  search -E '(/home/[a-z]+|/Users/[A-Za-z]+|/root|/tmp/[a-z]+)/'
)"

code=('*.ts' '*.js' '*.mjs' '*.json' '*.yaml' '*.yml')
report 'Site URL or admin password in code (read them from the environment):' "$(
  search -E 'automationintesting\.online' "${code[@]}"
  search -iE "password['\"]?[[:space:]]*[:=][[:space:]]*['\"]password['\"]|ADMIN_PASSWORD: *password" "${code[@]}"
)"

report 'Trailing whitespace:' "$(
  search -E '[[:blank:]]+$'
)"

# Exit code 2 is the one that makes the hook report these messages.
[ "$found" -eq 0 ] || exit 2
