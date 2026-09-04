# The fold, and how a panel says "there is more below"

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** the problem's real name (**illusion of completeness**, Tognazzini 1998, NN/g) and the uncomfortable finding that a full-width horizontal rule is one of its named causes, which this project's own seam convention (ADR 0045) can produce; the research's actual recommendation is **peeking, cut-off content**, not a gradient; the scroll-shadow technique's settled provenance (Komarov's original, Verou's `background-attachment: local` version that self-cancels when there is no overflow); Material's on-scroll elevation is a *header* cue, not a panel cue; **the scrollbar cannot be the cue on macOS** (default "Automatically based on mouse or trackpad" hides it on a trackpad — so verify with the default setting, not yours); sticky headers answer "where am I", not "is there more"; collapsed-by-default groups cautioned against by NN/g for exactly this shape of panel. Checked 2026-08-20; **as shipped** (F6 step 6, ADR 0050 §5) — the studio's answer is the app-wide scrollport rule in `apps/studio/src/app/scrollport.css`, layout-only, with the entry's own gradient recommendation deliberately narrowed and the measurement table recorded in the entry's dated "As shipped" section.

_Checked 2026-08-20 (F6). Reuse this before searching the web; add to it — with a new date — when something here is re-verified or extended._

_The F6 defect behind this (C-047) is Inspector panels whose content continues below the visible area with nothing on screen saying so. Two separate questions hide inside it: **does the panel scroll at all** (a layout bug), and **does the writer know it scrolls** (a signalling problem). This entry is about the second._

## Does this problem have a name and a body of research?

**Verdict: CONFIRMED — it is called the illusion of completeness, and it is one of the older named findings in the field.**

Nielsen Norman Group's definition: the illusion occurs when "the visible content on the screen appears to be complete, when in fact more information exists outside of the viewable area." The term was coined in 1998 by Bruce Tognazzini. NN/g's own measurement puts 57% of viewing time above the fold, dropping off sharply below it ([NN/g — The Illusion of Completeness](https://www.nngroup.com/articles/illusion-of-completeness/); [NN/g — Why Didn't People Scroll? The Illusion of Completeness](https://www.nngroup.com/videos/illusion-completeness/); [NN/g — Scrolling and Attention](https://www.nngroup.com/articles/scrolling-and-attention/)).

The causes NN/g names are worth reading against this studio's own panels, because two of them are things a careful designer does on purpose:

- large hero content that fills the visible area;
- **"distinct horizontal lines spanning page width"**, which read as a barrier and say *the content ends here*;
- expansive white space between sections;
- interruptions such as ads or promotions that look like an ending.

**The one to sit with is the horizontal rule.** This project's own docked-panel convention (ADR 0045) is a flat tone-step plus a **seam** — and a full-width seam near the bottom of a visible area is, per NN/g, precisely the thing that manufactures a false bottom. That is not an argument against the seam convention; it is a reason to check where the last seam lands relative to the fold in any panel that scrolls.

## What is the actual cue — a fade at the fold, or something else?

**Verdict: MIXED. The fade is a real, widely-implemented technique, but the published *guidance* recommends a different cue, and no design system found in this pass states "put a gradient at the fold" as a rule.**

**What the research recommends is peeking content, not a gradient.** NN/g's recommendations are about partial visibility: **"ensure that additional content peeks above the fold to lead users to scroll further"** and **"show additional content bleeding off screen"** ([NN/g, above](https://www.nngroup.com/articles/illusion-of-completeness/)). The signal is a half-visible row — cut-off text, a partly-shown card — because a cut-off thing is unambiguous evidence that something continues. This is cheaper than any CSS effect and it is the cue with research behind it.

**What engineering ships is the scroll shadow, and it has a clear provenance but no design-system mandate.** Roman Komarov published the original pure-CSS experiment using absolutely-positioned pseudo-elements to mask gradient shadows ([Roman Komarov — Scrolling shadows](https://kizu.dev/shadowscroll/)); Lea Verou reworked it to need no extra elements at all, using `background-attachment: local` so the masking gradients scroll with the content and uncover the shadow only when there is something to scroll to ([Lea Verou — Pure CSS scrolling shadows with `background-attachment: local`](https://lea.verou.me/blog/2012/04/background-attachment-local/), 2012). CSS-Tricks carries it as a canonical trick ([CSS-Tricks — Scroll Shadows](https://css-tricks.com/books/greatest-css-tricks/scroll-shadows/)), and there is an overview of the several variants ([Francesco Schwarz — Overview of CSS-only scrolling shadows and content fading techniques](https://isellsoap.net/articles/overview-css-scrolling-shadows-and-content-fading-techniques/)). The property that makes the Verou version worth preferring is that **it is self-cancelling**: the shadow only appears when the container actually overflows, so it never lies about content that is not there.

**What Material publishes is adjacent but not the same thing.** Material's on-scroll behaviour applies to the **top app bar**, not the scrolling panel: when content scrolls beneath it, the bar takes elevation level 2 (3dp) and a surface-tint container colour, so the bar separates itself from the content moving under it ([Material 3 — Top app bar specs](https://m3.material.io/components/app-bars/specs); [Material — App bars: top](https://m2.material.io/components/app-bars-top); the older [Material — Scrolling techniques](https://m1.material.io/patterns/scrolling-techniques.html) covers the behaviours generally). That is a cue that **something is scrolling now**, appearing only once the writer has already scrolled — it does not tell a stationary reader that more exists. Useful, but it does not solve the illusion of completeness; it solves the separate problem of a header floating ambiguously over content.

## Can the scrollbar itself be the cue?

**Verdict: REFUTED on macOS — by default there is no scrollbar to see until the writer already scrolls.**

macOS System Settings ▸ Appearance offers three values for **Show scroll bars**: *Automatically based on mouse or trackpad* (the default — scroll bars appear when a mouse is connected and stay hidden on a trackpad), *When scrolling* (they appear during a scroll and fade away after), and *Always* ([MacRumors — How to Make Scroll Bars Always Visible in macOS](https://www.macrumors.com/how-to/make-scroll-bars-always-visible/); [MacMost — Mac Scroll Bar Options](https://macmost.com/mac-scroll-bar-options.html)).

**For this studio:** on the machine this product is developed and used on — a Mac laptop with a trackpad, on the default setting — a scrollable panel presents **no visual difference at all** from a panel whose content simply ends. The cue must come from the content or the container, never from the scrollbar. It also means a developer who has set scroll bars to *Always* will not be able to see this defect on their own screen, which is worth writing down for whoever verifies C-047: **check it with the scroll-bar setting on the default, not on yours.**

## Sticky headers and collapsed groups — do they help?

**Verdict: sticky headers CONFIRMED as a shipped pattern for keeping context; collapsed-by-default groups MIXED, and cautioned against for this shape of panel.**

**Sticky headers.** VS Code's **Sticky Scroll** pins the enclosing scopes to the top of the editor as you scroll, so the context of what you are looking at never leaves the screen. It is configurable — `editor.stickyScroll.enabled`, `editor.stickyScroll.maxLineCount` (default 5), and `editor.stickyScroll.defaultModel` choosing between outline, folding and indentation providers ([VS Code — User interface](https://code.visualstudio.com/docs/editing/userinterface)). Note precisely what it is for: it answers *where am I* in a long scroll, not *is there more below*. It is the right pattern for a long Inspector with several named sections, and the wrong answer to the fold question on its own.

**Collapsed-by-default groups.** NN/g's guidance is more negative than the pattern's popularity suggests: accordions "diminish content visibility and increase interaction cost", and should be avoided "when your audience needs most or all of the content", when there is little visible content to begin with, when the content is complex and multi-level, or when uninterrupted reading matters. Their summary of the choice — tabs suit a few long sections, accordions suit many short ones ([NN/g — Accordions on Desktop: When and How to Use](https://www.nngroup.com/articles/accordions-on-desktop/); [NN/g — Accordions: 5 Scenarios to Avoid Them](https://www.nngroup.com/videos/avoid-accordions/); [NN/g — Accordions for Complex Website Content on Desktops](https://www.nngroup.com/articles/accordions-complex-content/)).

**For this studio:** collapsing Inspector sections by default would hide the very content the writer came for, and NN/g's "little visible content on the page" exclusion applies directly to a narrow dock. Collapsing is a good *option* (and the Navigator accordion proposal in the 2026-08-17 survey is a different case — those sections are alternatives, not one continuous read). It is not a fix for a panel that does not scroll.

## What this adds up to for F6

The fix for C-047 is the layout one — **the panel must scroll within the viewport, and nothing may render unreachable** — and that is a correctness matter, not a signalling one. On top of it, in order of evidence:

1. **Let content peek.** Size sections so the next one is visibly cut off at the fold rather than landing flush. This is the only cue with research behind it, and it costs nothing.
2. **Add a scroll shadow that appears only on real overflow** (Verou's `background-attachment: local` form), so the container never claims content it does not have.
3. **Do not rely on the scrollbar**, and do not verify with a non-default scroll-bar setting.
4. **Watch where full-width seams land** — a seam just above the fold actively creates the false bottom.

## As shipped — F6 step 6, 2026-08-20

_This section is the record of what the recommendations above actually became, and where one of them was **not** followed. Written after the work, from measurement, not from the plan._

**Where each panel's fold landed, measured on the running studio at 1280×720 in the "Long video" project.** These are the numbers worth keeping, because the defect turned out not to be "no cue" so much as "the wrong two things look identical":

| panel | scrollport | blank below the last item at the TRUE end | gap between items mid-list | hidden below the fold |
|---|---|---|---|---|
| Inspector | `.ed-tabpanel` | **16px** | **16px** | 479px (4 cards, incl. the runtime Target row at y≈980 against a fold at y=687) |
| Brief | `.br-view` | **24px** | **24px** | 217px (one whole field) |
| Navigator tree | `.pt-tree` | **8px** | 0px between rows; row height 32px | 237px (7 rows) |
| Transcripts | `.tr-view` | — | — | **703px, and unreachable** |

The first three columns are the finding. **In every panel the true bottom of the content and a mid-scroll fold that happened to land in a gap were pixel-identical**, because the port's symmetric padding put the same amount of blank in both places. That is the illusion of completeness manufactured by the studio's own even spacing, not by any missing effect. Two supporting details:

- The Inspector at 720p drew an `.ed-insp-row` top hairline at **y=686 with the port's bottom edge at y=687** — a full-width rule one pixel above the fold, which is NN/g's named cause quoted above, arriving by coincidence of scroll position rather than by design.
- The **tree** did technically cut a row at the fold ("Captions", 660→692 against a fold at 687), but only **5px of a 32px row** was hidden. A row cut by 5px reads as a whole row. "Peeking" is not a boolean; a peek too small to see is the same as none.

**The rule that shipped** (`apps/studio/src/app/scrollport.css`, guarded by `apps/studio/src/app/theFoldHasACue.test.ts`): a scrollport reserves **no block-end padding**, and the content's **last child** carries a trailing space of `--w-space-12` (48px) that no mid-list gap can imitate. Blank against the bottom edge therefore means "the end"; content against it means "there is more". One convention, seven surfaces (`.ed-tabpanel:not(.is-flush)`, `.ed-binder-list`, `.ed-nav-section__body`, `.br-view`, `.pk-view`, `.dl-view`, `.tr-view`, `.mr-view`), with the exceptions written down as data rather than left out.

**Recommendation 2 above — the Verou scroll shadow — was deliberately NOT taken**, and this entry is narrowed accordingly rather than left to be re-read as approval. The entry's own §"What is the actual cue" already found that no design system publishes the fade as a rule; a technique that is widely implemented and nowhere specified is exactly the shape of thing this project treats as inventing. So the shipped cue is layout only, and the guard test asserts that `scrollport.css` contains no `linear-gradient`, `background-attachment`, `box-shadow` or `mask-image`. **If the shadow is ever wanted, it needs its own decision, not this entry.**

**What the spacing-only cue costs, stated.** Space at the end of a scroller is scrollable, so a panel whose content lands within 48px of its port's height now scrolls a little and shows only that space. Measured: at 1440×1000 the Navigator's tree went from fitting exactly (`scrollHeight` 784 in 795) to **29px of scroll range that reveals nothing** (824 in 795). It is a small overstatement of what lies below — the inverse of the illusion of completeness — and it is the same kind of thing the 8–32px of block-end padding these panels already carried was doing for free. Where there is real overflow (the Inspector's 1013 in 502) it does not register. **This is the honest limit of a layout-only cue and should be quoted whenever someone re-opens the shadow question**, because the self-cancelling property is the one real argument for the shadow.

**The ratio, honestly.** 48px beats the Inspector's 16px gap and the Brief's and Transcripts' 24px by 2× or more, and beats a whole 32px tree row. Against **Packaging's 32px field gap it is only 1.5×**, which is the weakest instance of the cue in the shipped studio. 64px was rejected because it is a third of a Navigator section's entire body.

**The Transcripts defect was a different animal and is worth separating.** `.tr-view` was the only project view with no `overflow`, no padding and no page background, and **no ancestor of it scrolls either** — `.ed-project-stage` and `.ed-body` are `overflow: visible` and `.ed-root` is `hidden` — so 703px was unreachable by keyboard as well as mouse, with both transcripts still empty. That is a layout correctness bug, not a signalling one, and it is the reminder this entry's closing section already tried to give: **always answer "does it scroll at all" before "does the writer know it scrolls".**

## Found along the way

- **NN/g's "57% of viewing time above the fold" (2018)** ([NN/g — Scrolling and Attention](https://www.nngroup.com/articles/scrolling-and-attention/)) is the number to cite if anyone argues content below the fold is equivalent to content above it. It is not — but the same body of work is equally clear that people *do* scroll when given a reason to. The finding is about attention distribution, not about a hard limit, and should not be cited as "put everything above the fold".
- **The scroll-shadow technique's history is a nice case of the pattern this corpus exists for:** Komarov's version needed extra elements and special handling for horizontal scrolling; Verou's needed neither. Anyone reaching for a scroll shadow should take the later one and not rediscover the earlier one — the two are a decade old and settled.
- **Material's on-scroll elevation is a *header* cue, not a *panel* cue** ([Material 3, above](https://m3.material.io/components/app-bars/specs)). Recorded because "Material does scroll shadows" is an easy thing to half-remember and then mis-cite; what Material actually specifies is a bar that gains elevation and tint when content passes under it. If this studio wants that behaviour, it belongs on the panel header, and it is a separate decision from the fold cue.
- **VS Code's Sticky Scroll defaults to 5 lines** and falls back through three content models when a language lacks the first ([VS Code, above](https://code.visualstudio.com/docs/editing/userinterface)). The transferable idea is the cap: a sticky header region that can grow without limit eats the viewport it was meant to make navigable.

_Added 2026-08-20 while shipping the fix:_

- **CSS can now ask whether a container actually scrolls, and this is the thing to check next time.** MDN documents **scroll-state container queries**: `@container scroll-state(scrollable: …)` takes `none`, `top`/`right`/`bottom`/`left`, `x`/`y`, `block-start`/`block-end`/`inline-start`/`inline-end`, `block`/`inline`, alongside `scrolled:`, `snapped:` and `stuck:` with their own value sets ([MDN — `@container`](https://developer.mozilla.org/en-US/docs/Web/CSS/@container); [MDN — Container scroll-state queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_conditional_rules/Container_scroll-state_queries)). **`scroll-state(scrollable: block-end)` is literally "there is more below"**, which would let a fold cue — spacing or shadow — appear only when it is true, and it is what makes Verou's self-cancelling trick expressible without a background hack. **Support was NOT established in this pass**: MDN's scroll-state page carries no compatibility table, and its own examples ship a `@supports not (container-type: scroll-state)` warning — which is also the feature-detection idiom to use, so a future version can be added with a real fallback rather than as a gamble. Checked 2026-08-20.
- **`stuck:` is in the same family**, and this studio already has two sticky bars (`.pb-run`, `.pk-preview`) whose whole design problem is "look attached only once you are actually pinned". Material's on-scroll elevation — recorded above as a *header* cue that CSS could not express — is precisely `@container scroll-state(stuck: block-start)`. Noted here so the next person meeting that problem does not conclude, as this corpus previously did, that it needs JavaScript.
- **A peek smaller than roughly a fifth of the item is not a peek.** Measured, not sourced: the Navigator tree at 720p hid 5px of a 32px row at the fold and read as a clean ending. No source found in either pass puts a number on how much of an item must be cut for the cue to work; NN/g's guidance says "peeks" and "bleeding off screen" without a threshold. Treat this as this studio's own observation and not as published fact.
- **Scroll containers keep the last child's block-end margin in their scrollable area** — verified in this runtime rather than assumed, because the neighbouring folklore (that `padding-bottom` on a scroll container is dropped) is real in some engines and made the mechanism look risky. Measured: the Inspector's `scrollHeight` moved 981 → 1013 for a −16px padding / +48px margin swap, the tree's 752 → 792 for −8 / +48. The margin is honoured in both a block scrollport and a flex-column one (`.mr-view`).
