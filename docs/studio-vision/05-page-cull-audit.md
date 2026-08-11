# Deewan — Page / Navigation Audit (hops, redundancy, TMI)

Read-only audit of `http://localhost:5174` (code: `/Users/monzirbashir/Downloads/deewan-local`,
mainly `app/src/router.tsx`... actually `app/src/routes/router.tsx`, the page components under
`app/src/routes/`, and `api/deewan_api/refs.py`). Nothing changed; `var/` not touched.

This is a **structure** audit — hops, duplicate routes, hub-page noise — not a feature audit.
Where a page's *content* (not its plumbing) was already ruled on, this doc points at
`deewan-cull-decision-sheet.md` / `deewan-feature-inventory.md` rather than re-litigating it.

## Summary

**12 suggestions, 6 app areas.** The one that matters most: an episode's "writing screen" is
two entire, fully-built, non-cross-linked surfaces (Workbench and Studio) — the owner has to
remember which URL holds the actual work for a given episode, and the record page's one styled
button only goes to one of them. Everything else is smaller: a few hub pages padded with
permanently-empty tiles or "not built yet" panels, two routes that are byte-for-byte the same
page under different URLs, and a handful of dead redirect-only routes nobody links to anymore.

| # | Category | Count |
|---|---|---:|
| Intermediary/hop | 2 |
| Redundant | 3 |
| TMI/noise | 3 |
| Merge candidate | 3 |
| Dead/near-dead | 1 |

(Some rows carry two categories at once — e.g. the comments duplication is both "redundant"
and effectively "dead" for one of its two URLs; counted once under its primary label above.)

---

## Today

### 1. Today's episode card shows a 13-stage rail; only 4 stages are real
- **Route:** `/today` — http://localhost:5174/today
- **Category:** TMI
- **What's wrong:** The "This week's episode" card renders a segmented progress rail
  labelled "Stage 1 of 13" — intake, brief, treatment, drafting, pre-lock, locked, shot,
  published, retro, archived, in-development, scripted, aired/linked. But the Episodes
  page's own filter (`REAL_STAGES` in `EpisodesPage.tsx`) says only four of those are the
  actual pipeline today: **in-development, scripted, aired, archived**. Every glance at
  Today shows nine dead segments from a workflow that no longer exists.
- **Suggestion:** Shrink the rail (or the component behind it, `StageRail.tsx`) to the 4
  real stages, or drop the rail in favor of the plain stage chip already used elsewhere
  (episode record page, episode table).
- **Default recommendation:** Simplify to 4 stages. **Risk/what's lost:** nothing — old
  episodes' historic stage names still render fine as chips; this only removes the
  9-segment visual filler on a page the owner opens daily.

---

## Episodes

### 2. Workbench and Studio are two separate, unlinked writing screens for one episode
- **Routes:** `/episodes/$ep/workbench` and `/episodes/$ep/studio` —
  e.g. http://localhost:5174/episodes/sk-e010/workbench and
  http://localhost:5174/episodes/sk-e010/studio
- **Category:** Redundant / merge (the single highest-impact finding in this audit)
- **What's wrong:** Both are real, fully built "sit down and write this episode" screens —
  confirmed live on `sk-e010`. Workbench is a long stacked page of accordions (research,
  corpus memory, audience memory, assists, packaging, production). Studio is a distinct
  shell with Write/Reference/Arrange/Audition modes, its own version list and ⌘K palette.
  **Neither links to the other** — each only has a "back to episode" link. The episode
  record page's one styled, primary-color button ("Open workbench") goes to Workbench
  only; there is no visible way into Studio from anywhere in normal navigation except
  typing the URL. Today's "current episode" card also only links to Workbench. The result:
  the owner has to remember, per episode, which of two URLs holds "the actual writing."
  (A prior pass explicitly ruled to keep both live side by side — see `router.tsx`'s own
  comment near `studioEpisodeRoute` and `workbenchRoute` — so this is a re-surfaced
  decision, not a new discovery, but it is exactly the "too many hop-through, redundant
  screens" feeling being audited for here.)
- **Suggestion:** Pick one canonical writing surface. Studio is the newer shell and already
  reads the same episode/version data Workbench does; Workbench has more of the real
  AI-pass wiring built out today. Either (a) retire Workbench once Studio's panels cover
  the same ground, or (b) fold Workbench's panels into Studio as additional tabs/modes and
  redirect `/episodes/$ep/workbench` there. At minimum, cross-link the two immediately so
  the owner isn't guessing.
- **Default recommendation:** Owner call (re-affirm or reverse the prior ruling) — this
  audit's default nudge is toward **Studio as the long-term single surface**, since it's
  the more recent, more structured shell. **Risk/what's lost:** Workbench's panels
  (corpus memory / number-check / audience-comment passes) are real, working logic that
  would need to migrate, not just a UI to delete — see `deewan-cull-decision-sheet.md`
  §A for the panel-by-panel disposition already worked out.

### 3. Workbench is a long wall of AI-pass cards, several showing raw provider errors
- **Route:** `/episodes/$ep/workbench` — http://localhost:5174/episodes/sk-e010/workbench
- **Category:** TMI
- **What's wrong:** Confirmed live: the page stacks ~20 pass cards across 5 panels. Several
  read "Not run yet" (dead weight until clicked), and several failed ones show raw
  technical text verbatim, e.g. `OperationalError: database is locked` and
  `HTTPStatusError: Client error '400 Bad Request' for url
  'https://api.anthropic.com/v1/messages'`. That is implementation detail, not something
  an owner reading their own episode needs to see.
- **Suggestion:** Collapse "Not run yet" cards by default (expand-on-demand), and translate
  provider/HTTP errors into one plain sentence ("This assist couldn't run — try again").
  Separately, the prior feature-cull sheet already recommends moving Packaging and
  Production (5+5 passes) off the drafting surface entirely under "Finish" — doing that
  alone would cut this page's card count roughly in half.
- **Default recommendation:** Simplify (collapse idle cards + humanize errors); defer the
  bigger Packaging/Production move to the owner calls already queued in the cull sheet.
  **Risk/what's lost:** none — purely presentational.

### 4. `/episodes/board` duplicates a toggle the Episodes page already has
- **Route:** `/episodes/board` — http://localhost:5174/episodes/board
- **Category:** Redundant / dead
- **What's wrong:** `EpisodesPage.tsx` already has a client-side Table/Board button group
  right in the page header — clicking "Board" flips the exact same fetched rows into the
  kanban layout, no navigation involved. `/episodes/board` is a second URL that does
  nothing `/episodes` plus one click doesn't already do; it exists only because the route
  was wired to pass `view="board"` as a prop.
- **Suggestion:** Cut the standalone route. If a linkable "board view" is worth keeping,
  reflect it as `/episodes?view=board` instead of a distinct path.
- **Default recommendation:** Cut the route. **Risk/what's lost:** none — same component,
  same data; the in-page toggle already does this.

### 5. `/studio` (no episode) is an orphaned redirect that falls back to a page that already exists
- **Route:** `/studio` — http://localhost:5174/studio
- **Category:** Dead/near-dead + intermediary
- **What's wrong:** `/studio` isn't in the 6-item main nav and isn't linked from Today, the
  episode record page, or Workbench — the only ways to land here are typing the URL or
  already being inside Studio (its ⌘K palette is mounted only inside `StudioShell`, so it
  can't even be reached from elsewhere via the palette). When there's no "current episode"
  set, it renders one line of text plus a second copy of the Episodes list — a page that
  already exists at `/episodes`.
- **Suggestion:** Resolve alongside #2. If Studio becomes the canonical writing surface,
  wire `/studio` into real nav (Today's card, the record page's button) so the redirect
  earns its keep. If Workbench stays canonical, this route and its fallback page are dead
  weight and can go.
- **Default recommendation:** Owner call, tied to #2. **Risk/what's lost:** n/a until #2
  is decided.

---

## Library

### 6. The Library front page is half empty tiles
- **Route:** `/library` — http://localhost:5174/library
- **Category:** TMI (hub page)
- **What's wrong:** Confirmed live: of the 9 collection tiles, 5 show a permanent **0** —
  Entities, Timeline, Jokes & Motifs (Registry), Snapshots, Cutting-room Floor — each with
  its own "0 [something]" sub-line. These are the same collections already flagged in
  `deewan-cull-decision-sheet.md` §D as empty-shell pages with no writer (some CUT, some
  OWNER-CALL §7.6/§7.7). This entry is the **navigation** consequence of those feature
  calls: every visit to the Library hub, the owner scans past 5 dead tiles to reach the 4
  real ones (Scripts, Research, Claims, Comments) plus Jokes & bits.
- **Suggestion:** No new decision needed here — once the owner answers §7.6/§7.7 and the
  already-recommended CUTs (registry, snapshots) land, remove those tiles from this grid
  rather than leaving them at "0." Flagging it here so it's visible as a navigation cost,
  not just a data-model one.
- **Default recommendation:** Defer to the feature-cull sheet's rulings; prune tiles once
  decided. **Risk/what's lost:** none beyond what's already scoped there.

### 7. `/library/scripts` and `/library/research` are one component with a prop
- **Routes:** `/library/scripts`, `/library/research` — http://localhost:5174/library/scripts,
  http://localhost:5174/library/research
- **Category:** Merge candidate (low priority)
- **What's wrong:** Both routes render the same `DocumentsPage` component, differing only
  by a `collection` prop. Given the two-document-per-episode model (one research doc, one
  script), this is a thin split — two Library tiles and two hops for what could be one
  page with a role filter.
- **Suggestion:** Could combine into a single `/library/documents` page with a
  Scripts/Research toggle (same pattern as the Episodes Table/Board toggle). Low urgency:
  both collections are real and populated (7 scripts, 5 research docs).
- **Default recommendation:** Keep as-is for now — flagging as a minor future candidate,
  not worth the churn today. **Risk/what's lost:** none either way.

---

## Audience

### 8. `/library/comments` and `/audience/comments` are the exact same page at two URLs
- **Routes:** `/library/comments`, `/audience/comments` —
  http://localhost:5174/library/comments and http://localhost:5174/audience/comments
- **Category:** Redundant (the clearest case in this audit)
- **What's wrong:** Both routes render the identical `CommentsPage` component over the
  same 625-row comment table — confirmed live, byte-for-byte the same content and header.
  It's worse than a harmless duplicate: `CommentsPage`'s own filter/search code is
  hardcoded to navigate to `/library/comments` (`router.tsx` line ~106), so applying any
  filter while sitting on `/audience/comments` silently bounces you over to the other URL.
  Nothing in the app actually links to `/audience/comments` — the Audience overview page
  and every video page link to `/library/comments` instead — yet `refs.py`'s canonical
  route for a `comment` object is `"comment": "/audience/comments#{id}"`, the *opposite* of
  what the UI actually uses. So the one "official" link shape in the backend points at the
  URL the frontend treats as the throwaway.
- **Suggestion:** Pick one canonical URL — recommend `/library/comments`, since every
  in-app link and the page's own internal navigation already use it — and make
  `/audience/comments` a redirect to it (same pattern already used for the dead
  `/import`/`/intake` routes). Fix `refs.py`'s `comment` route to match, so the backend and
  frontend finally agree on the one address for a comment.
- **Default recommendation:** Collapse to `/library/comments`, redirect the other.
  **Risk/what's lost:** none — same data, same component; this also fixes a real
  ref/UI mismatch as a side effect.

---

## Ops

### 9. The Ops overview shows two "not built yet" panels in the live grid
- **Route:** `/ops` — http://localhost:5174/ops
- **Category:** TMI
- **What's wrong:** Confirmed live: the 6-panel Ops grid includes "Crons & timers" and
  "Quality" panels that read, verbatim, *"This screen isn't built yet. Nothing here is
  broken — there's just nothing here yet."* They're honest (not a fake "0" answering the
  question falsely, per the page's own design comment), but they're still two dead tiles
  taking up a third of the grid on a page meant to answer "what runs, what broke, what it
  cost" at a glance. Already flagged for CUT at the feature level in
  `deewan-cull-decision-sheet.md` §G.
- **Suggestion:** Remove the two placeholder panels now; re-add them only once something
  real backs them. Shrinks the overview from 6 tiles to 4 that all answer something.
- **Default recommendation:** Cut the 2 placeholders. **Risk/what's lost:** none — no
  functioning surface exists behind either today.

---

## Settings

### 10. Settings is a hub page plus 5 near-trivial sub-pages
- **Routes:** `/settings` (hub) → `/settings/connections`, `/settings/show`,
  `/settings/profile`, `/settings/appearance`, `/settings/prompts` —
  http://localhost:5174/settings
- **Category:** Intermediary / merge
- **What's wrong:** For a single-owner app, reaching any one setting is a guaranteed
  2-hop trip: the index page, then one of 5 tiles, each a full separate route. Appearance,
  Profile and Show in particular are each a handful of fields — a lot of page-plumbing for
  a small amount of content the owner touches rarely.
- **Suggestion:** Collapse into one `/settings` page with in-page sections (anchored
  headers or an accordion) instead of a hub + 5 routes — cuts every settings visit from 2
  hops to 1. Connections (the credential vault: enter/rotate/test/revoke keys) is the one
  surface complex enough it might be worth keeping as its own page even if the rest merge.
- **Default recommendation:** Merge Show/Profile/Appearance/Prompts into one sectioned
  page; leave Connections standalone. **Risk/what's lost:** none functionally — this is
  presentation-only; note it's a bigger refactor than the other rows here, so lower
  urgency despite being a clean win.

---

## Cross-cutting

### 11. Four routes exist only to redirect to `/episodes`
- **Routes:** `/import`, `/intake`, `/intake/batches`, `/intake/batches/$batchId` —
  http://localhost:5174/import, http://localhost:5174/intake,
  http://localhost:5174/intake/batches, http://localhost:5174/intake/batches/abc123
- **Category:** Dead
- **What's wrong:** All four exist solely to `redirect({ to: '/episodes' })` — the
  bulk-import/pairing-bench UI they used to point at was removed already (per
  `router.tsx`'s own comments). Confirmed nothing in the current app links to any of them
  — no nav item, no button, no in-app href — so they only matter to someone with an old
  bookmark or external link. Already flagged CUT at the feature level.
- **Suggestion:** Safe to delete outright now that they're invisible in the UI and only
  the router file itself references them.
- **Default recommendation:** Cut. **Risk/what's lost:** breaks a stale external
  bookmark/link into one of these four paths (it currently redirects cleanly instead of
  404ing) — low risk given none are surfaced anywhere in the live app today.

### 12. (Rolled into #2/#5) Studio's command palette only exists inside Studio
- **Route:** n/a (component, not a page) — noted here because it explains why #5 is an
  orphan
- **Category:** Intermediary (contributing cause, not a standalone page to cut)
- **What's wrong:** The ⌘K command palette (`CommandPalette.tsx`) is mounted only inside
  `StudioShell`, so it can't be used to jump *into* Studio from anywhere else — it only
  works once you're already there. Combined with #2/#5, this means Studio has no
  discoverable entry point anywhere in the app's normal navigation.
- **Suggestion:** If Studio becomes canonical (per #2), mount the palette app-wide (in
  `AppLayout`) so it becomes the actual fast way in, not just a tool for once you've
  arrived.
- **Default recommendation:** Owner call, tied to #2. **Risk/what's lost:** n/a.

---

## Genuinely ambiguous — needs the owner

- **#2/#5/#12 (Workbench vs. Studio):** this is the one place this audit disagrees, in
  effect, with a prior explicit ruling to keep both live. Worth re-asking now that the
  owner is the one reporting the "too many hop-through pages" feeling firsthand — the
  router comment framing this as settled may be worth revisiting given that feedback.
- **#10 (Settings merge):** how far to merge is a taste call — full single-page vs.
  keeping 2-3 of the 5 as standalone (Connections especially).
- **#6 (Library front tiles):** not a new question — it's already queued as owner-calls
  §7.6/§7.7 in the cull-decision sheet; repeated here only to make its navigation cost
  visible.
