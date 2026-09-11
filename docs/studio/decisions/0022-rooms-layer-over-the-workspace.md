# ADR 0022 — A rooms layer over the workspace

**Status:** **Superseded by [0023](0023-a-project-is-a-workspace-you-open.md) (2026-08-16).** Accepted and shipped earlier the same day; retired within hours, before the record ever described released software.

**Why it was retired.** This ADR read the problem correctly — a long-video project is more than the draft, and the other stages need somewhere to live that is not a mode or a wizard — and answered it with DaVinci's model: a persistent bar of named rooms. The owner then chose the other well-precedented answer: *"the project tree is how you move."* A left project tree carries the same stages as nodes over the same one project, and it costs no horizontal band of chrome. Both answers are real; only one gets to be the product, so this one is withdrawn deliberately rather than left to rot as a second navigation system.

**What ADR 0023 kept from it, unchanged:**
- **Rule 4, the load-bearing one:** the editor stays MOUNTED and is only hidden when another surface is showing. That is what makes "switching preserves all state; nothing is committed or lost" true, and it is now what makes swapping to a project view safe.
- **Rule 7's promise strip.** `PromiseStrip` survives the retirement and is re-homed in the project bar, still an honest empty placeholder until Packaging fills it.
- **Rule 8's chrome policy.** Chrome stays LTR-English with logical properties and bidi-isolated content; `FR-U216` remains a separate, unbuilt owner decision.

**What was removed:** `app/RoomBar.tsx`, `app/RoomScaffold.tsx`, `app/RoomShell.tsx`, `app/rooms.ts`, `app/rooms.css` and their tests; the `AppShell` `RoomScaffold` wiring is reverted so the editor is the shell's direct child again, and the height contract returns to `.app-shell__view > .ed-root` in `app/styles.css`. The rooms' command-bridge gating went with the scaffold; `EditorPage` pushes its bridge straight to `AppShell` as it did before.

_The original record follows, unedited — a decision is superseded, never rewritten (`decisions/README.md`)._

---

**Status (as accepted, 2026-08-16):** Accepted. Narrow addition: it adds a layer ABOVE ADR 0013 and does **not** supersede or rewrite it. ADR 0013 stays accepted and unchanged.

**Basis:** the long-video build-plan ledger (`docs/_archive/2026-09-11/long-video-project-buildplan-WORKING-2026-08-16.md`, archived 2026-09-11, §5.1 and §6.1), where the owner accepted the rooms model (answer A1 = YES). Grounded in DaVinci Resolve's "pages" bar and Premiere's "Workspaces" bar (research recorded in the ledger and this session).

## Context

A long-video project is more than the draft: it is planned, written, packaged (title/thumbnail/description), handed to an editor, and shipped. Today the studio is one screen — the ADR 0013 workspace ("Write"). Bolting the other stages on as modes, wizards, or extra tabs would break the non-modal law (ADR 0003) and blow the container budgets (ADR 0013).

Real tools solve this with a persistent bar of named **rooms** over one project: DaVinci Resolve's pages (Media · Cut · Edit · Fusion · Color · Fairlight · Deliver) and Premiere's Workspaces. One click switches; switching is navigation, not a mode; the project and its work are never torn down or committed on a switch — you grade in Color the same timeline you cut in Edit. The ledger's own architecture note anticipated this as "the atlas's own next step," needing a new ADR.

## Decision

Add a **room layer above ADR 0013's five containers.** The five containers are unchanged; they are the structure of the **Write** room, which routes to the existing editor workspace verbatim. The other rooms are added around it.

1. **Five rooms, as data.** `Plan · Write · Package · Hand off · Ship`, defined in one data module (`apps/studio/src/app/rooms.ts`), not hardcoded in markup (ADR 0002). Order follows the writing lifecycle. Only **Write** is a workspace today; the rest are empty, labeled shells that later phases fill (ledger §5.3–§5.7). Each shell states plainly what it is for and that it arrives later — no fake fields, no dead controls (ADR 0004).

2. **A persistent room bar at the top,** under the app menu bar (the Premiere placement). The studio already owns the bottom edge with a status bar, so the rooms live at the top — one home per fact (ADR 0013). Five short labels always fit.

3. **It is navigation, not a tablist.** A room switch swaps the whole primary surface, which the WAI-ARIA Tabs pattern does not cover — that pattern is for layered sections within one view, which is exactly what the in-container `TabStrip` already is. The room bar is a landmark `<nav>` with `aria-current="page"`, keeping rooms legibly distinct from container tabs for assistive tech (and matching Apple's "segmented control changes views, not attached to the panes"). Keyboard model is the same roving-tabindex the workspace tabs use: the bar is one Tab stop; Left/Right/Home/End move between rooms; one click / Enter / Space switches. Because a room mounts instantly, moving focus switches the room — the fluid "flip between pages" feel.

4. **The Write room stays mounted; switching hides it, never unmounts it.** This is what makes "switching preserves all state; nothing is committed or lost on a switch" true — the caret, the current lens, the find bar, and the live ProseMirror document survive a trip into another room. The empty shells hold no state, so they are mounted on demand. Switching is reversible navigation (ADR 0003); it never writes to the draft and is never part of Save.

5. **Honest command scope.** Because the editor stays mounted behind a shell room, its command bridge is forwarded to the shell only while Write is active: in a shell room the editor-only menu/palette items (Find, Add comment, the lenses, layout, review) grey out honestly, since they have nothing on screen to act on (ADR 0004). Document-level actions (Save, Close, Export, Duplicate) are studio-level, not part of that bridge, so they keep working from every room. The command registry stays the single wiring seam (ADR 0013).

6. **Rooms are per-project.** Opening a different project lands in its home room (Write), keyed on `projectIdOf` (ADR 0016); moving between documents inside one project keeps the current room. The reset is an effect, never a React `key` — a changing key would remount and destroy the live editor, the exact thing rule 4 prevents.

7. **A pinned promise strip at the top of Write.** A slim, always-present banner reserves the home for a video's promise (its title and hook), which the Package room will supply later (packaging-first, ledger §5.1). In this phase it is an empty, honest placeholder — it names what will pin there and shows no invented title (ADR 0004). When Package lands, the title/hook render there inside a bidi isolate.

8. **Chrome stays LTR-English; content follows content.** The room labels, the shell text, and the promise strip are English chrome, like every other label in the studio. The bilingual-chrome i18n seam (`FR-U216`) is a separate, unbuilt owner decision, so this layer does **not** invent one. The bar, strip, and shells use logical CSS properties and render correctly under an Arabic/RTL document; content isolates with the bidi primitives where content appears. Verified in a fresh browser in English and Arabic with no layout or overflow regression.

## Consequences

- **ADR 0013 is untouched.** Rooms are not a sixth container and do not change the budgets; the five containers remain the Write room's structure. Nothing moves out of the workspace.
- **Later phases fill the shells.** Plan, Package, Hand off, and Ship build inside their rooms (ledger §5, §7); the promise strip receives its data from Package. Each is a room/lens over the one project, never a wizard.
- **No new persistence.** The active room is view state, never saved and never in a `.ktb` copy.
- **Room switching is keyboard-reachable via the nav itself,** not the command registry, in this phase. Adding palette/menu room-switch commands is a possible later enhancement, kept out of scope to keep this change narrow.
- **The shell→editor height contract moves up one level:** the shell hands its height to the room scaffold (`app/styles.css`), and the editor's height is re-granted inside the Write room (`app/rooms.css`), so the editor keeps its own internal scroll and no second scrollbar appears.
- **New files:** `app/rooms.ts`, `app/RoomBar.tsx`, `app/RoomScaffold.tsx`, `app/RoomShell.tsx`, `app/PromiseStrip.tsx`, `app/rooms.css`, plus tests. **Changed:** `app/AppShell.tsx` (swap `EditorPage` → `RoomScaffold` in the editor branch) and `app/styles.css` (height contract). `EditorPage` is unchanged.
