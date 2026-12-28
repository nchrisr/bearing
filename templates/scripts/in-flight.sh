#!/bin/bash
# Lists the work in flight in this repository (every unmerged branch, and every other worktree's
# uncommitted files) and says where it crosses the paths you plan to change. Two sessions that
# edit the same file end in a merge conflict or, worse, in one silently undoing the other.
#
# Usage: scripts/in-flight.sh                  every branch in flight, and the files it changes
#        scripts/in-flight.sh <path>...        only where those paths cross work in flight
# A path is a file, or a folder ending in "/". It needn't exist yet.
# Output, tab-separated, one line per crossing:
#   same file   <path>                 <branch>
#   same card   <card> (<involvement>) <branch>   <the branch's file on that card>
# With no paths:  <branch>   <file>
# Nothing on stdout means nothing crosses. It reads only: no fetch, no checkout. Run `git fetch`
# first if other machines push here. Branches with no commit in IN_FLIGHT_DAYS (default 30) are
# left out and counted on stderr.

set -u
days="${IN_FLIGHT_DAYS:-30}"
cards_dir="${CARDS_DIR:-docs/systems}"
root=$(git rev-parse --show-toplevel) || exit 1
cd "$root" || exit 1
default=$(git symbolic-ref -q --short refs/remotes/origin/HEAD) || {
  echo "Don't know origin's default branch. Run: git remote set-head origin --auto" >&2; exit 1; }
current=$(git symbolic-ref -q --short HEAD || echo "")
cutoff=$(( $(date +%s) - days * 86400 ))

# Every worktree but this one: "<branch><TAB><folder>".
worktrees=$(git worktree list --porcelain | awk -v here="$root" '
  /^worktree / { path = substr($0, 10) }
  /^branch refs\/heads\// { if (path != here) print substr($0, 19) "\t" path }')

# "<branch><TAB><file>" for everything in flight.
flight=""
stale=0
seen=" $current ${default#origin/} "
while IFS= read -r ref; do
  [ -n "$ref" ] || continue
  name=${ref#refs/heads/}; name=${name#refs/remotes/origin/}
  case "$seen" in *" $name "*) continue ;; esac
  [ "$name" = "HEAD" ] && continue
  seen="$seen$name "
  folder=$(printf '%s\n' "$worktrees" | awk -F '\t' -v b="$name" '$1 == b { print $2; exit }')
  # An old branch is left out, unless it's open in a worktree: that one is being worked on.
  if [ -z "$folder" ] && [ "$(git log -1 --format=%ct "$ref")" -lt "$cutoff" ]; then
    stale=$((stale + 1)); continue
  fi
  fork=$(git merge-base "$default" "$ref" 2>/dev/null) || continue
  files=$(git diff --name-only "$fork" "$ref")
  # A branch open in another worktree also counts what isn't committed there yet.
  if [ -n "$folder" ] && [ -d "$folder" ]; then
    files=$(printf '%s\n%s\n%s\n' "$files" "$(git -C "$folder" diff --name-only HEAD)" \
      "$(git -C "$folder" ls-files --others --exclude-standard)")
  fi
  while IFS= read -r file; do
    [ -n "$file" ] && flight="$flight$name	$file
"
  done <<< "$(printf '%s\n' "$files" | sort -u)"
done < <(
  git for-each-ref --format='%(refname)' --no-merged "$default" refs/heads refs/remotes/origin
  # A branch open in another worktree is in flight even before its first commit.
  printf '%s\n' "$worktrees" | awk -F '\t' '$1 != "" { print "refs/heads/" $1 }'
)
[ "$stale" -gt 0 ] && echo "left out: $stale branch(es) with no commit in $days days" >&2

if [ $# -eq 0 ]; then
  printf '%s' "$flight"
  exit 0
fi

# Reads one list from a card's frontmatter, as scripts/systems-touched.sh does.
read_list() {
  awk -v key="$1:" '
    NR == 1 && $0 == "---" { inside = 1; next }
    inside && $0 == "---" { exit }
    inside && $0 == key { grab = 1; next }
    inside && grab && /^  - / { sub(/^  - /, ""); gsub(/^[\047"]|[\047"]$/, ""); print; next }
    inside && grab { grab = 0 }
  ' "$2"
}

# Prints "<card> (<involvement>)" for each card that owns the file.
cards_of() {
  local card pattern involvement
  for card in "$cards_dir"/*.md; do
    [ -f "$card" ] || continue
    involvement=$(awk '/^involvement:/ { print $2; exit }' "$card")
    [ -n "$involvement" ] || continue
    while IFS= read -r pattern; do
      [ -n "$pattern" ] || continue
      if [[ "$1" == $pattern ]]; then printf '%s (%s)\n' "$card" "$involvement"; break; fi
    done < <(read_list owns "$card")
  done
}

out=""
for planned in "$@"; do
  planned=${planned#./}
  mine=$(cards_of "$planned")
  while IFS='	' read -r branch file; do
    [ -n "$file" ] || continue
    case "$planned" in
      */) same=0; case "$file" in "$planned"*) same=1 ;; esac ;;
      *)  same=0; [ "$file" = "$planned" ] && same=1 ;;
    esac
    if [ "$same" = 1 ]; then
      out="${out}same file	$file	$branch
"
      continue
    fi
    [ -n "$mine" ] || continue
    while IFS= read -r card; do
      [ -n "$card" ] || continue
      if printf '%s\n' "$mine" | grep -qxF -- "$card"; then
        out="${out}same card	$card	$branch	$file
"
      fi
    done <<< "$(cards_of "$file")"
  done <<< "$flight"
done
printf '%s' "$out" | sort -u
exit 0
