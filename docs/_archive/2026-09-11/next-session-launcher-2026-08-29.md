# Next-session launcher — 2026-08-29 (owner-directed clean shutdown)

**Read first, as always:** `HANDOFF.md` → `NOW.md`. Then this file is the working
queue. The owner's direction at shutdown: continue with the unbuilt inventory and
everything the day surfaced. Standing model policy holds: research and content drafts
on Sonnet agents (drafting to scratchpad, never the tree), the main session builds;
never Opus. Raise the OPEN-QUESTIONS §A items early, not at session end.

## The queue, in order

### 1. The tutorial at full capacity (owner ruling, top priority, in-flight)

The owner overruled the tutorial's "pre-performs nothing" design: every feature a
writer can use is already IN the tutorial project when it opens — an example, not a
text. The working spec, mechanism, and scope are in
[`tutorial-full-capacity-grounding-2026-08-29.md`](tutorial-full-capacity-grounding-2026-08-29.md):
perform-at-birth through the real domain actions (never a widened seed DTO), a
Newsletter and a promoted Short beside the Script, full Packaging, comments, takes, a
Cut, a held beat, a named version, promises, keywords, translations, pronunciations —
and the two deliberate test pins (one material, one reel) change with the unit, in
its ADR. Both languages measured against `ai-writing-signs.md`.

### 2. The "@" and "/" layer — the owner reports it STILL broken (Tab first)

At shutdown the owner's words: "the tab is not working, and [the next session] should
see what we agreed on again regarding / and @ — basically you did nothing." Treat the
owner's live experience as ground truth over this session's green tests. What the
records claim: the Tab fix landed (ADR 0145 addendum 4 — an open list owns Tab) and
41 real-browser tests pass on three engines; the owner has NOT confirmed it, and
reports Tab broken from their seat. The next session's order of work on this front:
(1) rule out staleness first — the fix deployed minutes before the report; the
owner's tab must take the "Reload to update" toast (or a fresh window) before any
conclusion; (2) then sit with the live app and walk
[`inline-syntax-design-2026-08-28.md`](inline-syntax-design-2026-08-28.md) clause by
clause against what the owner actually experiences — the agreed design is the spec,
not the test names; (3) close every gap found, in code, and ask the owner to confirm
each closure from their own seat before calling anything done. If real Safari is
where it fails, the one-checkbox `safaridriver` enablement (below) unlocks scripted
proof. Do not present green tests to the owner as an answer again.

### 3. The unbuilt inventory as the running queue

[`unbuilt-inventory-2026-08-29.md`](unbuilt-inventory-2026-08-29.md) is the
deduplicated map of everything not yet made — work it top-down with the owner,
skipping 👤 rows until the owner answers them. The largest active thread is §1 (the
linked/repurposing model, phases 2b piece 3 → 7); the one open 🐞 is the teleprompter
in real Safari (§6). Note for that bug and anything real-Safari: `safaridriver` is
present but "Allow remote automation" (Safari → Settings → Developer) is still OFF —
one owner checkbox unlocks scripted real-Safari testing permanently.

### 4. What 2026-08-29 surfaced (beyond the inventory)

- **Owner look-pass corrections shipped today** — read their ADRs before touching the
  areas: the phone wall is ONE line, one language at a time, preference-remembered
  (ADR 0150 + addenda); Tab never leaves an open trigger list (ADR 0145 addendum 4);
  Help's typographic form is grounded (ADR 0034 addendum 3 +
  `research/help-viewer-typography.md`); Ink is the shipped default theme (ADR 0034
  addendum 2); the accent is the restored terracotta and the palette pass stays
  owner-directed (ADR 0148 addendum 3, register row 65).
- **The register gate is house law**: every writer-facing/public string is measured
  against `reference/ai-writing-signs.md` (CLAUDE.md working rule, owner directive).
  The word for what the inline entry types is "the annotation's text" — never "note".
- **e2e spec names still say "note"** (`atMenu.spec.ts`) — internal-only, rename
  cheaply next time that file is open anyway.
- **The identity is the multi-format writing studio** — the YouTube video is the
  first project type ONLY; positioning it as a script/video app is a fatal error
  (owner, README fixed in `7ec8993`; memory + launch folder carry the rule). The
  Arabic mark is **استديو الكاتب** (owner ruling; launch folder D5).

### 5. The deployment loop (this lives nowhere else — keep it working)

The studio is LIVE as a quiet test channel (not the announced launch):
`https://katib-studio-app.monzirbashir.workers.dev` — Cloudflare Worker
`katib-studio-app`, auto-building from the private GitHub repo
`Al-mubarmij/katib-studio` (SSH auth on this Mac works; the repo is a
history-preserving filtered mirror of this one). Build command carries the phone-wall
flag: `VITE_SMALL_SCREEN_GATE=1 pnpm --filter @katib/studio build`; deploy
`npx wrangler deploy` (root `wrangler.jsonc`). **To redeploy after local commits**,
re-run the deterministic split and push:

```
git clone --no-local --quiet /Users/monzirbashir/Downloads/deewan-local /tmp/ks
cd /tmp/ks && git filter-repo --quiet --path apps --path packages --path docs \
  --path tools --path .claude --path CLAUDE.md --path LICENSE --path README.md \
  --path .gitignore --path pnpm-workspace.yaml --path package.json \
  --path pnpm-lock.yaml --path tsconfig.base.json --path wrangler.jsonc \
  --path brand
git remote add origin git@github.com:al-mubarmij/katib-studio.git && git push origin main
```

Same keep-list every time (deterministic hashes → clean fast-forward). The list
GREW once, per this section's own caution: `brand` joined on 2026-08-31 when the
identity masters landed at the repo root (ADR 0152) — the site's asset pipeline
cites them, and a keep-list that drops the artwork of record would mirror a repo
that cannot explain its own icons. Growing the list changes the filtered hashes
from that commit forward only; history before the path existed is untouched, so
the push stays a fast-forward. DNS is on
Cloudflare; mail (Google Workspace, hello@) rides the same zone — the domain
`app.katibstudio.com` may still need its custom-domain attach (Worker → Settings →
Domains & Routes) if the owner hasn't done it. A browser that held an old version
shows "Reload to update"; the old tutorial project persists in existing origins
(local-first — fresh profile to see a reseeded one).

### 6. The launch-planning folder (outside this repo)

`/Users/monzirbashir/Downloads/KATIB-STUDIO-360/` — the owner's launch plan: the
bilingual-equality standard, web/deployment plan, brand (استديو الكاتب ruled; the
fused kaf/K mark still §A14), copy decks, campaign, the owner-decision register
(D-list; D2/D5/D8/D9 ruled), the email runbooks, and `14-AI-WRITING-SIGNS.md` (the
repo's own copy is `reference/ai-writing-signs.md`). Not build authority (ADR 0006);
its operative parts land in-repo when adopted.

## Gate discipline reminder (a failure today, closed)

Two commits shipped with a red typecheck because a piped `tail -1` swallowed the exit
code (fixed forward in `1b5834b`). Run gate steps with each exit code read
individually — never through a pipe that can mask one.
