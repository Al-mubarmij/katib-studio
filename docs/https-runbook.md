# Serving the test deployment over HTTPS

Why this exists: `crypto.randomUUID` and `crypto.subtle` are **secure-context-only**.
Served as `http://100.91.137.50:5173` the app is not a secure context, so both are
absent. That killed every write in the app (P0-1 in `docs/test-report-20260722.md`)
and silently disabled in-browser hashing.

`newNonce()` now degrades (`app/src/lib/api.ts`), so **writes no longer depend on
HTTPS**. Hashing still does: without `crypto.subtle`, `hashFile` returns `null` and
pre-flight can only answer "new", so duplicates are caught late — at ingest, by the
server — rather than before the bytes are sent. HTTPS is what makes the deployment
whole.

Everything below runs **on the Mac Mini** (`monzir@100.91.137.50`).

## 0. Install Caddy

```sh
brew install caddy
```

## 1. Pick a certificate

### Option A — Tailscale MagicDNS name (recommended)

A real, publicly-trusted certificate. No browser interstitial, on any client.

Requires HTTPS certificates enabled for the tailnet: Tailscale admin console →
**DNS** → **HTTPS Certificates** → Enable.

```sh
tailscale cert monzirs-mac-mini.tail68b3e2.ts.net
```

That writes `monzirs-mac-mini.tail68b3e2.ts.net.crt` and `.key` into the working
directory. Then:

```sh
cd ~/deewan-web
DEEWAN_LAN_ADDR=monzirs-mac-mini.tail68b3e2.ts.net \
DEEWAN_LAN_TLS="tls ./monzirs-mac-mini.tail68b3e2.ts.net.crt ./monzirs-mac-mini.tail68b3e2.ts.net.key" \
caddy run --config Caddyfile
```

The app is then at `https://monzirs-mac-mini.tail68b3e2.ts.net`.

**The MagicDNS name must be in Vite's `server.allowedHosts`** — Vite 6 blocks
requests whose `Host` header it does not recognise. It is already listed in
`app/vite.config.ts`; add any further names there.

### Option B — self-signed for the bare Tailscale IP

Caddy's own CA, which is what `tls internal` in the Caddyfile does by default:

```sh
cd ~/deewan-web
DEEWAN_LAN_ADDR=100.91.137.50 caddy run --config Caddyfile
```

Browsers will show an interstitial until Caddy's root is trusted on **each client**
(`sudo caddy trust` trusts it only on the machine running Caddy). Clicking through
the warning still yields a secure context, so this does unblock the app — it is
just not a state to leave a deployment in.

To use an explicitly generated self-signed pair instead:

```sh
openssl req -x509 -newkey rsa:2048 -nodes -keyout deewan.key -out deewan.crt -days 365 \
  -subj "/CN=deewan" \
  -addext "subjectAltName=IP:100.91.137.50,DNS:monzirs-mac-mini.tail68b3e2.ts.net"

DEEWAN_LAN_ADDR=100.91.137.50 \
DEEWAN_LAN_TLS="tls ./deewan.crt ./deewan.key" \
caddy run --config Caddyfile
```

Do not commit the key.

## 2. What the site block does

`Caddyfile`'s second block terminates TLS and fronts the **running dev servers** —
it does not need a production build:

- `/api/*` → `127.0.0.1:8787` (FastAPI), with `flush_interval -1` so SSE streams
- everything else → `127.0.0.1:5173` (Vite), which owns the SPA and its HMR socket

Both on one origin, which is what keeps session cookies and SSE free of CORS.

Override the upstream with `DEEWAN_SPA_UPSTREAM` if the dev server moves.

## 3. Verify

```sh
caddy validate --config Caddyfile --adapter caddyfile
```

Then, in the browser console on the served origin:

```js
({ secure: isSecureContext, uuid: typeof crypto.randomUUID, subtle: typeof crypto.subtle })
// → { secure: true, uuid: "function", subtle: "object" }
```

And drive one real write — pair a document on `/intake/pairing` and confirm
`POST /api/actions/pairing-confirm` returns 200 in the network panel.

## Status

Not yet run on the Mini. This machine has no credentials for
`monzir@100.91.137.50` (no SSH key present; Tailscale SSH is not enabled on that
host), so the steps above are unexecuted there.

The configuration itself is verified: both `DEEWAN_LAN_TLS` paths pass
`caddy validate`, and the block was run against the real app on this host —
Caddy terminating TLS with a self-signed cert carrying
`subjectAltName=IP:100.91.137.50, DNS:monzirs-mac-mini.tail68b3e2.ts.net`, proxying
SPA and API, yielding `isSecureContext: true` and a `pairing-confirm` write
returning 200.
