#!/usr/bin/env bash
# Fetches the two large design skills into .claude/skills at a pinned commit.
# They are not committed: Taste is 40 MB (photos, 3D renders, icon sets), Hallmark 7 MB,
# five times this repository's whole history. See docs/TOOLING.md.
#
#   bash scripts/fetch-skills.sh            # both, skipped when already there
#   bash scripts/fetch-skills.sh hallmark   # one
#   bash scripts/fetch-skills.sh --force    # fetch again (after a pin changes)
#
# Each skill is fetched from its official GitHub repository at the commit below (read and checked
# before it was pinned), only its skills/<folder>, with the repository's LICENSE beside it.
# Nothing is executed from the download. Needs git and github.com.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="$ROOT/.claude/skills"

# name | repository | commit | folder under skills/
PINS=(
  "design-taste-frontend|Leonxlnx/taste-skill|952435f63acece7d2fcb4b4d3c1786c1c43603e0|taste-skill"
  "hallmark|Nutlope/hallmark|04977e15f3dfd6ee4b74c887dac3eb52665d6c92|hallmark"
)

force=0; wanted=()
for a in "$@"; do
  case "$a" in
    --force) force=1 ;;
    *) wanted+=("$a") ;;
  esac
done

fetch() {
  local name=$1 repo=$2 sha=$3 dir=$4
  if [[ -f "$DEST/$name/SKILL.md" && $force -eq 0 ]]; then echo "$name: already there"; return; fi
  local tmp; tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' RETURN
  git -C "$tmp" init -q
  git -C "$tmp" remote add origin "https://github.com/$repo.git"
  git -C "$tmp" config core.sparseCheckout true
  printf 'skills/%s/\nLICENSE\n' "$dir" > "$tmp/.git/info/sparse-checkout"
  git -C "$tmp" fetch -q --depth 1 origin "$sha"
  git -C "$tmp" checkout -q FETCH_HEAD
  [[ "$(git -C "$tmp" rev-parse HEAD)" == "$sha" ]] || { echo "$name: commit mismatch" >&2; return 1; }
  rm -rf "$DEST/$name"
  mkdir -p "$DEST"
  cp -R "$tmp/skills/$dir" "$DEST/$name"
  [[ -f "$DEST/$name/LICENSE" ]] || cp "$tmp/LICENSE" "$DEST/$name/LICENSE"
  echo "$name: $repo@${sha:0:7} → .claude/skills/$name ($(du -sh "$DEST/$name" | cut -f1))"
}

for pin in "${PINS[@]}"; do
  IFS='|' read -r name repo sha dir <<< "$pin"
  if [[ ${#wanted[@]} -gt 0 ]]; then
    hit=0; for w in "${wanted[@]}"; do [[ $w == "$name" || $w == "$dir" ]] && hit=1; done
    [[ $hit -eq 1 ]] || continue
  fi
  fetch "$name" "$repo" "$sha" "$dir"
done
