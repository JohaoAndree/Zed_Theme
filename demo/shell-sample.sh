#!/usr/bin/env bash
# Muestra sintetica Bash para builtins, comandos, banderas y variables.
set -euo pipefail

PALETTE_NAME="zed-carbon"
export MIN_CONTRAST_AA="4.5"

check_sample() {
  local target_file="$1"
  local mode="${2:---strict}"

  if [[ -f "${target_file}" ]]; then
    echo "Verificando ${PALETTE_NAME} en ${target_file} (${mode})"
    wc -l -n "${target_file}" || true
  fi
}

check_sample "themes/zed-carbon-color-theme.json" --strict
