#!/usr/bin/env bash
# Testa, compila e publica dist/ na branch gh-pages (GitHub Pages).
set -euo pipefail
cd "$(dirname "$0")/.."
npm test
npm run build
touch dist/.nojekyll
# Monta o commit com um índice à parte, sem mexer na branch nem nos arquivos atuais.
indice=$(mktemp -u)
trap 'rm -f "$indice"' EXIT
export GIT_INDEX_FILE="$indice"
git --work-tree=dist add -A -f .
arvore=$(git write-tree)
pai=$(git ls-remote origin refs/heads/gh-pages | cut -f1)
if [ -n "$pai" ]; then git fetch -q origin gh-pages; fi
novo=$(git commit-tree "$arvore" ${pai:+-p "$pai"} -m "Publica $(git rev-parse --short HEAD)")
git push origin "$novo:refs/heads/gh-pages"
