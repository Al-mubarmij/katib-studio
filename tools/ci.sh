#!/usr/bin/env bash
# The phase gate, runnable anywhere (spec 16 §5, §9.5).
#
# Every check that must be green before a work package can be called done. Ordered
# cheapest-first so a broken contract fails in seconds rather than after Playwright
# has booted a browser.
#
#   tools/ci.sh            full run
#   tools/ci.sh --fast     skip E2E (unit + lint + contracts only)
set -uo pipefail
cd "$(dirname "$0")/.."

FAST=0
[[ "${1:-}" == "--fast" ]] && FAST=1

FAILED=()
step() {
  local name="$1"; shift
  printf '\n\033[1m▸ %s\033[0m\n' "$name"
  if "$@"; then
    printf '\033[32m  ✓ %s\033[0m\n' "$name"
  else
    printf '\033[31m  ✗ %s\033[0m\n' "$name"
    FAILED+=("$name")
  fi
}

# ---- Generated artifacts are in sync with their contracts (ADR 0001) ----------
step "tokens in sync"      node tools/build-tokens.mjs --check
step "locales in sync"     node tools/build-locales.mjs --check
step "fonts in sync"       node tools/build-fonts-css.mjs --check
# The manifest's theme colours and the installed icons are generated from
# warraq.json like everything else here (WP8). Without this gate a token change
# silently leaves someone's home-screen icon on last month's palette.
step "PWA assets in sync"  node tools/build-pwa-assets.mjs --check

# ---- The contract invariants (ADR 0002) --------------------------------------
step "contrast (WCAG 2.2 AA)"   node tools/check-contrast.mjs
step "logical CSS only"         node tools/lint-logical-css.mjs app/src
step "logical CSS (stories)"    node tools/lint-logical-css.mjs stories
step "strings in tables"        node tools/lint-strings.mjs
step "contract invariants"      node tools/check-invariants.mjs

# ---- Types and lint ----------------------------------------------------------
step "typecheck"  npm --workspace app exec -- tsc -p tsconfig.app.json --noEmit
step "eslint"     npm --workspace app run lint

# ---- Unit tests --------------------------------------------------------------
step "unit (client)"  npm --workspace app run test

# ---- Fixtures + API ----------------------------------------------------------
if [[ -f fixtures/verify.py ]]; then
  step "fixture determinism" python3 fixtures/verify.py
fi
if [[ -x api/.venv/bin/python ]]; then
  step "api tests" bash -c 'cd api && .venv/bin/python -m pytest -q'
fi

# ---- Build + E2E -------------------------------------------------------------
if [[ $FAST -eq 0 ]]; then
  # The committed corpus is `--scale full`, so nothing here ever built `small`
  # and it sat broken for several phases (order.issued=17 against a floor of 20)
  # while every gate stayed green. A scale nobody builds is a scale that rots.
  if [[ -x api/.venv/bin/python ]]; then
    step "fixtures build at --scale small" \
      bash -c 'api/.venv/bin/python -m fixtures.generate --out "$(mktemp -d)/small" --seed 20260720 --scale small >/dev/null'
  fi
  step "production build" npm --workspace app run build
  step "e2e + axe + visual" npm --workspace app run e2e
fi

printf '\n'
if (( ${#FAILED[@]} )); then
  printf '\033[31m✗ %d gate(s) failed:\033[0m\n' "${#FAILED[@]}"
  printf '   - %s\n' "${FAILED[@]}"
  exit 1
fi
printf '\033[32m✓ all gates green\033[0m\n'
