#!/usr/bin/env bash
set -euo pipefail

restore_asset() {
  local output="$1"
  local pattern="$2"
  mapfile -t parts < <(find assets-source -maxdepth 1 -type f -name "$pattern" -print | sort)
  if [ "${#parts[@]}" -eq 0 ]; then
    echo "No encoded asset parts found for $output" >&2
    exit 1
  fi
  cat "${parts[@]}" | base64 --decode > "$output"
  if [ ! -s "$output" ]; then
    echo "Reconstructed asset is empty: $output" >&2
    exit 1
  fi
}

restore_asset "file_00000000fca471fba5edec04a19f449c.png" "executive-background.png.b64.part*"
restore_asset "ogh-preview-subsidiaries-q18.webp" "subsidiaries-q18.webp.b64.part*"
echo "OGH image assets restored from repository source chunks."
