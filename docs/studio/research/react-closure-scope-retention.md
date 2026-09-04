# React closure-scope retention — the mechanism, and the fix classes

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounds the memory-fix phase's Unit 2 (Root 1 of the verified memory investigation: ~6.5 KB retained per keystroke, forever). CONFIRMED from two independent, authoritative, directly-quoted sources: V8 engineer Vyacheslav Egorov's own explanation of V8's Context-per-scope allocation (one Context shared by every closure created in a scope; retained whole if any one escaping closure is retained, whether or not it reads every captured variable) and Kevin Schiener's React-specific "Sneaky React Memory Leaks" (the same mechanism through `useMemo`/`useCallback`, with the `useRef` fix quoted directly — the mechanism this codebase's own pre-existing `AppShell.tsx` `ctxRef` pattern was already, correctly, working around without a citation). States the honest limit plainly: the exact heap retainer path is the investigation's own heap-snapshot finding, not re-derived by this pass (no browser/profiler access during grounding) — this entry supplies the mechanism and the fix classes (ref-read pattern, scope splitting, and why the React Compiler does NOT eliminate this class), written to be reusable beyond this one fix. Checked 2026-08-31.

_Grounds Unit 2 of the memory-fix phase (`reference/memory-fix-grounding-2026-08-31.md`
§2) — Root 1 of the verified memory investigation
(`/Users/monzirbashir/Downloads/katib-studio-memory-investigation-verified-2026-08-31.md`),
~6.5 KB retained per keystroke, forever, traced to `AppShell.tsx`/`EditorPage.tsx`'s
own `useMemo`/`useCallback` factories. Written to be reusable beyond this one fix —
any future `useMemo`/`useCallback` that closes over a large or frequently-recreated
value should be checked against this entry first. Checked 2026-08-31._

## The mechanism

**V8 creates one Context object per scope, shared by every closure created in that
scope — not one Context per closure.** Quoted directly from Vyacheslav Egorov (V8
team), ["Grokking V8 closures for fun (and profit?)"](https://mrale.ph/blog/2012/09/23/grokking-v8-closures-for-fun.html)
(mrale.ph, 2012-09-23, fetched directly 2026-08-31 — the mechanism described is V8's
own closure/Context implementation and has not changed since; the date is recorded
honestly as when the mechanism was documented, not claimed as recent news):

> "if `Context` is potentially needed it will be created eagerly when you enter the
> scope and will be shared by all closures created in the scope."

The consequence, worked through with a real code example in the same post: a closure
that never itself reads a particular captured variable can still retain it, because it
shares its Context with a SIBLING closure (created in the same scope) that does read
it. Egorov's own example names it directly — a closure `innerG` that does not touch
`GIANT`/`HUGE` "will retain: `GIANT` through a link to a shared `Context`... `HUGE`
through a link to a shared `Context` that links to the parent." The retaining edge is
the shared Context object, not any individual closure's own captured-variable list.

**Applied to a React function component:** every render is one function call (one
scope, in V8's terms). Every `useMemo`/`useCallback` factory function written inside
that render is a closure created in that ONE shared scope. If the render body declares
many `const`s — some large (a computed object, a derived array), some small — and
DIFFERENT memoized factories each capture different subsets of them, V8 may still
allocate one shared Context per render holding ALL of them, because context allocation
is scope-eager, not per-closure. If even ONE of those memoized values escapes the
render (is stored in state, handed to a child that stores it, or otherwise outlives
the render that created it) and is RETAINED, the whole Context — and everything else
declared in that render's scope — is retained with it, whether or not the escaping
closure actually reads those other values.

**Confirmed for React specifically, with the fix pattern named directly**, in Kevin
Schiener, ["Sneaky React Memory Leaks: How `useCallback` and closures can bite you"](https://www.schiener.io/2024-03-03/react-closures)
(schiener.io, published 2024-03-03, fetched directly 2026-08-31):

> "All closures share a common context object from the time they were created."

Schiener's own diagnosis of why this becomes a REPEATED, GROWING leak rather than a
one-time cost: "Having more than one `useCallback` hook in a component makes it super
hard to reason about what's being held in memory and when it's being released" —
because each hook's OWN dependency array decides independently whether IT gets a fresh
closure this render, so a component with several memoized values and mismatched
dependency arrays can end up with SOME hooks still holding references to an OLD
render's Context (because their own deps didn't change) while a NEWER Context is also
alive (because a different hook's deps did change) — and if the OLD Context itself
holds a reference forward to something that only exists because of the NEW render (a
common shape when a memoized value is threaded back in through a prop or piece of
state, which is exactly `EditorPage`/`AppShell`'s own `commandBridge`
→`editorBridge`→`ctx`→`contextMenuSeam`→`contextMenu` round trip), the chain can grow
by one link per render rather than being replaced.

**Recommended fix, quoted directly from Schiener:** move the large/long-lived value
into a `useRef` instead of letting it live as a plain `const` in the render's shared
scope:

> "Use `useRef` for large objects... you need to handle the object's lifecycle
> yourself and clean it up properly."

A `useRef`'s `.current` slot is a SEPARATE heap object from the render's own Context —
reading `ref.current` inside a closure does not pull the whole surrounding render
scope in with it, because the ref object itself, not the enclosing function scope, is
what the closure captures. This is exactly the mechanism behind this codebase's own
existing `ctxRef` pattern (`apps/studio/src/app/AppShell.tsx:379-384`, predating this
research — the comment there already states the practical effect: "The keyboard
listener reads the context through a ref, so it is attached ONCE for the life of the
app instead of being torn down and rebuilt on every keystroke") — this corpus entry
supplies the mechanism that pattern was (correctly) working around without a citation.

## Honest verdict

**Confirmed, convergent from two independent, authoritative angles** — the ENGINE
level (Egorov, a V8 engineer, describing V8's own Context allocation) and the
FRAMEWORK level (Schiener, describing the same mechanism's specific shape in React
function components with `useMemo`/`useCallback`). Both are real, dated, and quoted
directly above rather than paraphrased from a secondary summary.

**What is NOT independently re-verified by this pass:** the EXACT retainer path inside
this studio's own heap (which specific Context object holds which specific stale
reference forward across which specific number of renders) was established by the
investigation report's own heap-snapshot tooling (`retainers.mjs`, described as living
in that session's scratchpad) — a live Chrome heap snapshot, which this grounding pass
had no browser/profiler access to reproduce (the phase's own constraints forbid
starting a dev server or browser during grounding). This entry's contribution is the
MECHANISM (verified from primary/authoritative sources) and the STATIC churn map
(verified by reading the actual `AppShell.tsx`/`EditorPage.tsx` source and dependency
arrays directly — see the grounding spec) that together explain WHY the measured
retention is consistent with this mechanism and WHAT source-level change removes the
churn that feeds it. The empirical PROOF that the fix works is the investigation's own
constant-content typing probe, re-run as this fix's acceptance gate — not a
re-derived heap snapshot.

## Fix classes (general, beyond this one phase)

1. **Read through a ref, not a closure, for anything called well after its birth
   render.** The pattern this studio already had once (`ctxRef`) and is extending in
   this phase: a `useMemo`/`useCallback` factory that would otherwise close directly
   over a large or frequently-changing value instead reads `someRef.current` at CALL
   time. The memoized function itself can then have an empty (or near-empty)
   dependency array — genuinely stable across renders — while still always acting on
   current data. Costs: the value must be kept fresh in the ref via a separate,
   trivial effect (`useEffect(() => { someRef.current = value })`), and anything
   inside the memoized closure that needs to be REACTIVE (re-render the consumer when
   it changes) cannot use this pattern for that specific value — see the correctness
   trap resolved in the grounding spec §2.3 (`selectedSectionId`/`selectedMaterialId`
   had to stay OUTSIDE the ref-based stable closures for exactly this reason).
2. **Scope splitting: expose the smallest fact a consumer needs, not the largest
   object it happens to live on.** This phase's Edge A fix (grounding spec §2.3) is
   this class: `EditorCommandBridge.selectedSection.body` (a live string, changing
   every keystroke) existed only so ONE consumer could ask a yes/no question
   (`.trim().length > 0`); replacing the live string with the boolean directly turns a
   value that changes every keystroke into one that changes only when the answer
   actually flips, which lets `useMemo`'s own dependency-array equality check do the
   rest — no ref needed for this half, just a narrower, more honest interface.
   Applicable whenever a memo's dependency array is wider than what its consumers
   actually read.
3. **The React Compiler does NOT eliminate this class.** Flagged because it is an
   easy hope to reach for: Schiener's own follow-up piece, ["Sneaky React Memory
   Leaks: How the React compiler won't save you"](https://www.schiener.io/2024-07-07/react-closures-compiler)
   (schiener.io, 2024-07-07 — title only, not independently fetched/quoted this pass;
   recorded as a citable pointer for whoever investigates the compiler as a future
   fix, not verified in depth here) exists specifically to correct the assumption
   that automatic memoization removes manual closure-retention bugs. Not relied on by
   this phase's fix, and not recommended as a substitute for the ref/scope-splitting
   fixes above without independently verifying that follow-up piece's claims first.

## Sources

- [Vyacheslav Egorov — "Grokking V8 closures for fun (and profit?)"](https://mrale.ph/blog/2012/09/23/grokking-v8-closures-for-fun.html) — fetched directly, 2026-08-31. Author is a V8 team member; the post documents V8's own Context-per-scope allocation model directly, with a worked example of unrelated-variable retention through a shared Context.
- [Kevin Schiener — "Sneaky React Memory Leaks: How `useCallback` and closures can bite you"](https://www.schiener.io/2024-03-03/react-closures) — fetched directly, 2026-08-31. React-specific application of the same mechanism, with the `useRef` fix pattern quoted directly above.
- [Kevin Schiener — "Sneaky React Memory Leaks II: Closures Vs. React Query"](https://www.schiener.io/2024-05-29/react-query-leaks) — surfaced in the same search pass, title only, not fetched or verified this pass. Recorded as a citable pointer for a FUTURE investigation into closure retention interacting with a data-fetching cache (not relevant to this phase, which has no React Query).
- [Kevin Schiener — "Sneaky React Memory Leaks: How the React compiler won't save you"](https://www.schiener.io/2024-07-07/react-closures-compiler) — surfaced in the same search pass, title only, not independently fetched/quoted; see "Fix classes" #3 above for the honest caveat on how this pass is using it.
- This session's own direct reading of `apps/studio/src/app/AppShell.tsx` and `apps/studio/src/pages/editor/EditorPage.tsx` at HEAD `a3a0643` (2026-08-31) — the static churn map in the grounding spec, not a web source, but the evidence this entry's mechanism is being applied TO, not merely alongside.
- `/Users/monzirbashir/Downloads/katib-studio-memory-investigation-verified-2026-08-31.md` — the empirical measurement (~6.5 KB/keystroke, retained scope objects named directly) this entry's mechanism explains.
