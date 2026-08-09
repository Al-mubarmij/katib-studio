#!/usr/bin/env bash
#
# Push this working tree to the Mini and restart what needs restarting.
#
# This exists because the two trees drifted silently. Development happened here
# while the deployment served its own copy on the Mini, with no link between
# them: a fix could be written, tested and committed, and the running app would
# never see it — the served bundle was built from files that had diverged weeks
# earlier. Nothing reported the gap, so "I fixed it but it still crashes" was the
# only symptom anyone got.
#
# One command that copies, rebuilds and restarts is what keeps them the same
# tree. `--check` answers the other half — whether they are the same *right now* —
# without changing anything, so drift is visible before it is confusing.
#
# Usage:
#   tools/deploy.sh            # sync, rebuild, restart, verify
#   tools/deploy.sh --check    # report drift only; touch nothing
#
set -euo pipefail

HOST="${DEEWAN_HOST:-monzir@100.91.137.50}"
REMOTE="${DEEWAN_REMOTE_DIR:-~/deewan-web}"
ORIGIN="${DEEWAN_ORIGIN:-https://100.91.137.50}"
SSH_OPTS="-o StrictHostKeyChecking=no"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# The source of truth. Build output, dependencies and the generated fixture store
# are deliberately excluded: they are produced on the Mini, not shipped to it.
PATHS=(app/src app/e2e app/public app/index.html app/vite.config.ts app/playwright.config.ts
       api/deewan_api api/tests contracts fixtures tools Caddyfile package.json)

# -R keeps each source's path relative to the repo root; without it rsync drops
# every listed directory into the remote root and `app/src` lands as `src`.
rsync_args=(-azR --delete
            --exclude '__pycache__' --exclude '*.pyc'
            --exclude 'node_modules' --exclude 'fixtures/out' --exclude '.venv'
            # Playwright writes traces and its HTML report next to the specs.
            --exclude '.results' --exclude '.report')

if [[ "${1:-}" == "--check" ]]; then
  echo "== drift: $HERE -> $HOST:$REMOTE =="
  # --dry-run + --itemize-changes lists what a real sync *would* send. Empty
  # output means the trees agree.
  out=$(cd "$HERE" && rsync "${rsync_args[@]}" --dry-run --itemize-changes \
        -e "ssh $SSH_OPTS" "${PATHS[@]}" "$HOST:$REMOTE/" | grep -v '^$' || true)
  if [[ -z "$out" ]]; then
    echo "in sync."
  else
    echo "$out"
    echo
    echo "the deployed tree differs. run tools/deploy.sh to reconcile."
    exit 1
  fi
  exit 0
fi

echo "== sync =="
(cd "$HERE" && rsync "${rsync_args[@]}" -e "ssh $SSH_OPTS" "${PATHS[@]}" "$HOST:$REMOTE/")

echo "== build =="
ssh $SSH_OPTS "$HOST" "cd $REMOTE && PATH=/opt/homebrew/bin:\$PATH npm run build"

# The read-model store is generated, never copied — it is derived from the
# fixtures that were just synced, and shipping a prebuilt sqlite would hide a
# generator regression behind a stale file.
echo "== fixtures =="
ssh $SSH_OPTS "$HOST" "cd $REMOTE && [ -f fixtures/out/catalog.sqlite ] || \
  api/.venv/bin/python -m fixtures.generate --out fixtures/out --seed 20260720 --scale small >/dev/null"

echo "== restart api =="
ssh $SSH_OPTS "$HOST" "cd $REMOTE/api && pkill -f 'uvicorn deewan_api' || true; sleep 2; \
  (DEEWAN_STORE=../fixtures/out/catalog.sqlite nohup .venv/bin/uvicorn deewan_api.main:app \
   --host 0.0.0.0 --port 8787 > /tmp/api.log 2>&1 &)"

echo "== restart caddy =="
ssh $SSH_OPTS "$HOST" "cd $REMOTE && PATH=/opt/homebrew/bin:\$PATH; pkill -f 'caddy run' || true; sleep 2; \
  (nohup caddy run --config Caddyfile > /tmp/caddy.log 2>&1 &)"

sleep 6

echo "== verify =="
# The store, and a deep link. Both have been broken in ways that a request to
# `/` alone reported as healthy.
curl -sk "$ORIGIN/api/health" | python3 -c \
  'import json,sys; d=json.load(sys.stdin); print("store_available:", d["store_available"]); sys.exit(0 if d["store_available"] else 1)'
code=$(curl -sk -o /dev/null -w '%{http_code}' "$ORIGIN/today")
echo "GET /today -> $code"
[[ "$code" == "200" ]] || { echo "deep link is not served — check the SPA fallback in Caddyfile"; exit 1; }
echo "ok."
