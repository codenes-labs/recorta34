#!/usr/bin/env bash
# Instala dependências só quando o package-lock.json mudou desde a última instalação.
# O node_modules do container é um volume nomeado: sobrevive ao rebuild da imagem.
set -euo pipefail

cd "$(dirname "$0")/.."
stamp=node_modules/.lock-sha
current="$(sha256sum package-lock.json | cut -d' ' -f1)"

if [ -f "$stamp" ] && [ "$(cat "$stamp")" = "$current" ] && [ -d node_modules/@mediapipe ]; then
  exit 0
fi

echo "=== install-deps: package-lock.json mudou, rodando npm ci ===" >&2
npm ci --no-audit --no-fund
echo "$current" > "$stamp"
