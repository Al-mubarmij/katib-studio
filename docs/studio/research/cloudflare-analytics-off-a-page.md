# Keeping Cloudflare Web Analytics off a page

**Provenance:** Claude Opus 5.5 · main session · 2026-10-16

Source: developers.cloudflare.com/web-analytics/get-started/, read 2026-10-16, for the reader's link (road-0b) and the app.

- Automatic setup is on by default for a proxied site: "Your website is now using Web Analytics through the automatic setup, which is enabled by default." The proxy adds the beacon to the HTML it serves, on every proxied hostname of the zone.
- Seen on 2026-10-16: on `share.katibstudio.com/p/…` the proxy added the beacon with the page's own CSP nonce, so it ran; on `app.katibstudio.com` the page's policy (a hash, no nonce) blocked it, an error in every console.
- A response whose `Cache-Control` carries `no-transform` is left alone: "the Beacon script will not be automatically injected to your site, and Web Analytics will not work."
- The dashboard's Manage Site offers Enable, Enable excluding the EU, Enable with a manual snippet, and Disable, for the whole site; per-page control is under its Rules, not described on this page.
