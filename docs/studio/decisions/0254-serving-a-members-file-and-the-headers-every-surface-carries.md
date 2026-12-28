# ADR 0254 — Serving a member's file, and the headers every surface carries

- **Status:** Accepted (2026-10-09). Amends ADR 0244 (a kept file's serving and its end), ADR 0236 §S-2 (the origins the server answers with credentials) and ADR 0235 (the reader's page builds its comments as text). Lands the first five security findings of the blindspots pass (`reference/blindspots-2026-10-09.md`, finding 4, the three smaller ones on origins and `innerHTML`, and the known-but-homeless CSP and HSTS).
- **Date:** 2026-10-09
- **Numbering:** 0254, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Authority:** the owner's order of 2026-10-09 to fix the pass's security findings on the studio's own server and pages, each proved before and after, grounded on how Google Drive, GitHub, Slack and Cloudflare serve a user's file.
- **Evidence:** `research/serving-a-members-file.md` (the products, their live headers, Google's standard set), the site's own header source (`apps/web/deploy/headers.mjs`), and the checks named under each unit.

## Context

- A material's kept file in a shared project came back from `share.katibstudio.com` with the uploader's type, no `nosniff`, no `Content-Disposition` and no policy, from the host the session cookie reaches. An editor could keep an HTML or SVG file, and a member who opened its address got a page that ran as them: their projects, their export, their email. Proved before the fix by `materialFileRoutes.test.ts`: `text/html; charset=utf-8` back, no disposition.
- Deleting a project forever deleted its history and its storage; its files stayed in R2, counted and billed, after the project and the account were gone. The privacy page's "Deleting it forever deletes the server's copy for everyone" was not true of them. Proved before by `projectRoom.test.ts`: four files in the bucket after the purge.
- The deployed list of origins the server answered with credentials carried three localhost ports; any program on one of them on a writer's machine could read the writer's account with their cookie. Proved before by `deployConfig.test.ts`.
- The reader's page built its comment list and its form with `innerHTML`. The body was escaped (`commentsLogic.test.ts` held it), so nothing ran; the shape was still the one that goes wrong the day an escape is missed.
- The app answered with `x-robots-tag` and cache headers only (read live, 2026-10-09); the site has carried a policy and HSTS since 2026-08-30. The server carried a policy and `nosniff` but no HSTS.

## Decision

1. **A member's file is served under Google's set for user data from the application's own origin** (`research/serving-a-members-file.md`): `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`, `Cross-Origin-Resource-Policy: same-site`, and `Content-Disposition: inline` only for a kind a browser cannot run (an image, a PDF, a sound, a video, plain text, the list the studio's own viewer shows), `attachment` for every other kind, HTML and SVG first. The type is kept as a bare media type or `application/octet-stream` (`storedContentType`); no kind is refused on the way in, since ADR 0244 keeps any file. The studio never opens the address in a tab, so nothing it does changes.
2. **No cookieless domain yet.** Google and GitHub serve from a second registrable domain because they render users' HTML; the studio does not. The day a member's HTML must render as a page, it takes a second domain bought and attached in Cloudflare (the owner's), a Worker route on it to the same R2 object, and a signed short-lived address minted by the project server for each read, since no cookie crosses.
3. **A project's files go with it.** `purge` deletes every object under the project's id in the files bucket, a page at a time, as it deletes the history; a failure keeps the storage so asking again finishes it. The privacy page's sentence is now true of a file.
4. **The deployed origin list is the studio's own origin only.** A developer's origins ride on `wrangler dev --var` in the package's `dev` script, which Wrangler reads over the configured value for a local run; the Worker's fallback is the studio's origin alone; `.dev.vars*` is ignored by git as Cloudflare instructs.
5. **The reader's page builds every element as a node and sets every word as text.** The comment rows and the form; no string is read as markup there, but one: a sheet to post from reads its own page again from its own address after an Update, by the browser's `DOMParser`, which runs nothing in it, under the page's own policy (ADR 0258 point 14).
6. **Every host carries the site's header set from one home.** The app: `apps/studio/public/_headers`, the site's set with the policy sized to what the app loads (its bundles, the one inline script by its hash, its fonts here and at Google's two hosts until Fraunces is self-hosted, the project server over HTTPS and WebSocket, its files from its own `blob:` addresses, its service worker), `style-src 'unsafe-inline'` because React sets 43 style attributes. The server: `pageSecurityHeaders.ts` holds the `/api/*` set, the served and the refused page's sets, and the one HSTS value, the site's (`max-age=63072000; includeSubDomains`, no `preload`). A route or page added later takes its host's set from that home (HANDOFF, before a build, line 10).

## Units

| Unit | What | State |
|---|---|---|
| H-1 | The file route's headers and the kept type; proved by `materialFileRoutes.test.ts` and, in three desk engines, `e2e/materialFileAddress.spec.ts` (an HTML file saved, nothing in it runs; an image shown under the sandbox) | landed 2026-10-09 |
| H-2 | The purge deletes the files; `projectRoom.test.ts` | landed 2026-10-09 |
| H-3 | The origin list; `deployConfig.test.ts`, and `smoke.mjs` against a local `wrangler dev` with the `dev` script's origins (every check ok; 4173 allowed, an unlisted port refused) | landed 2026-10-09 |
| H-4 | The reader's page as nodes and text; `commentsLogic.test.ts` | landed 2026-10-09 |
| H-5 | The app's `_headers` and the server's HSTS; `app/deployConfig.test.ts` (the hash, the server's two addresses, the lockdown, no header twice), `pageSecurityHeaders.test.ts`, and in three desk engines `e2e/appHeaders.spec.ts` (the set on the response; the studio starts, its service worker takes control, both fonts load, the server's socket and fetch pass the policy, a shared project opens and a kept image opens in a new tab, no violation reported) | landed 2026-10-09 |

## Stated limits

- A PDF opened by its own address: Firefox and WebKit under Playwright save it; Chromium's viewer is not observable there (the control without a policy shows the same empty document and no refusal is logged). Whether Chrome's viewer shows a sandboxed PDF, and a `blob:` PDF under the app's `object-src 'none'`, is checked on the owner's screen; the studio's own Open path is unchanged by the file headers.
- Fraunces ships with the app since 2026-10-09 (ADR 0117), so the policy names no Google host.

## Consequences

- Built: `materialFileRoutes.ts` (`storedContentType`, `fileResponseHeaders`), `projectRoom.ts` (`MaterialFileBucket.list`/`delete`, `deleteUnder`), `index.ts`, `wrangler.jsonc`, `package.json`, `pageSecurityHeaders.ts` (the server's one home), `client/comments.ts` and `commentsLogic.ts` (`commentRows`), `apps/studio/public/_headers`, `e2e/staticWithHeaders.ts`, `e2e/appHeaders.spec.ts`, `e2e/materialFileAddress.spec.ts`.
- Records: ADR 0244's status; HANDOFF's build checklist line 10; the research entry and its index row.
