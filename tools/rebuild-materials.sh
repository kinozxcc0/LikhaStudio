#!/usr/bin/env bash
# Run in WSL/Linux. Input must be the ORIGINAL untouched baked directory.
set -euo pipefail
cd "$(dirname "$0")/.."
src=$(realpath "${1:?Pass an absolute path to the unmodified baked plates}")
dest=$(realpath assets/environments/baked)
[[ $src != "$dest" ]] || { echo 'Use separate source and output directories.' >&2; exit 1; }
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -std=c++17 -O3 tools/material-bake.cpp -lz -lwebp -o "$tmp/bake"
for mesh in assets/environments/mesh/*.bin; do
  id=$(basename "$mesh" .bin)
  for f in "$src/$id.webp" "$src/$id-preview.webp" "$src/$id-"*.webp; do
    [[ -f "$f" ]] || continue
    name=$(basename "$f")
    [[ -f "$tmp/$name" ]] || "$tmp/bake" "$mesh" "$f" "$tmp/$name"
  done
done
cp "$tmp/"*.webp "$dest/"
