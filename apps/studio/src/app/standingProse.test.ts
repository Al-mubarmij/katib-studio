import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import ts from 'typescript'

// A guard that reads the whole source tree takes seconds when other work shares the
// machine, and the suite's 5-second limit is for tests of behaviour, not for a walk of
// every file (the inefficiency audit of 2026-09-25, findings 4 and 5). This file alone
// gets a longer limit; no other test's limit changes.
vi.setConfig({ testTimeout: 30_000 })

/**
 * THE STANDING-PROSE GUARD — closes the faucet the 2026-08-21 header-and-census pass
 * emptied by hand.
 *
 * ── WHY THIS EXISTS ────────────────────────────────────────────────────────────
 *
 * The census (`docs/studio/research/view-headers-and-standing-explainers.md`) found 15
 * permanently-rendering explanations by reading every view file by hand — a pass, not a
 * guard. Nothing stops the SAME shape recurring the next time a view grows a paragraph:
 * `.w-note`, unconditional, explaining something rather than qualifying a value. The
 * owner's own words asking for this (2026-08-21): the census protected too much by
 * class alone ("method lines under derived clocks") when the actual ADR 0034 rule is
 * narrower — the short qualifier stays, the paragraph and its citation move — so a
 * PASS is not enough; the shape needs a mechanical net the same way a reserved word
 * (`vocabulary.test.ts`), an interactive pattern (`patterns.test.ts`) and a precedent
 * (`precedents.test.ts`) already have one.
 *
 * ── THE RULE ────────────────────────────────────────────────────────────────────
 *
 * Every `.w-note` paragraph or span that renders UNCONDITIONALLY in `pages/**\/*.tsx`
 * must be a row in `TABLE` below, naming the file, the line and the class-(a) reason
 * ADR 0034 §5 gives it (a value qualifier, a method line, a field caption, a live
 * status, and so on). A hit with no row fails the build, naming the file and the text
 * — so a paragraph landing back on a view has to be JUSTIFIED in the same commit that
 * adds it, not merely written. A row whose line no longer carries a `.w-note` (the text
 * moved, was deleted, or the file changed shape) is STALE and fails too, the same
 * mechanic `precedents.test.ts` already uses — an excuse cannot outlive the code it
 * excuses.
 *
 * ── HOW IT LOOKS, AND WHAT IT DELIBERATELY DOES NOT SEE ────────────────────────
 *
 * Sources are PARSED (the TypeScript compiler API), not grepped, and the shape looked
 * for is narrow and stated honestly:
 *
 *   · Only `<p className="...">` and `<span className="...">` with a LITERAL string —
 *     `<dd className={cn(...)}>`, a computed class, or any other tag name is not seen.
 *     `patterns.test.ts` already guards `className` more broadly for PATTERN classes;
 *     this file is deliberately narrower, matching the census's own method by hand.
 *   · "Unconditional" means: walking up from the JSX element, no `&&` (as its right
 *     side) or `? :` (as either branch) wraps it in the SAME expression. That is the
 *     shape NN/g's empty-state rule and this codebase's own `.w-empty` convention both
 *     use — `{list.length === 0 && <p className="w-empty">…</p>}` — so a note guarded
 *     that way is already known-conditional and is not reported.
 *   · What this CANNOT see, stated rather than hidden: a guard one level up (an early
 *     `if (!x) return …` before the JSX, or a whole component that is ITSELF only ever
 *     mounted conditionally by its caller — `ProjectNodeView`, `TensionStrip`'s empty
 *     branch). Both shapes exist in `TABLE` below with that limit named in their own
 *     reason, because the guard cannot tell them apart from a genuinely permanent note
 *     — a person can, which is exactly what writing the row asks for.
 *
 * ── PROVING IT (do this before trusting a change to this file) ─────────────────
 *
 * Add `<p className="w-note qa-probe">temporary</p>` to any page component, run this
 * file, watch `no undeclared standing prose` fail naming `qa-probe`, then remove it.
 */

interface StandingNoteRow {
  /** Repo-relative path. */
  file: string
  /** 1-based line the JSX element's opening tag starts on. */
  line: number
  /** The exact `className` value found there — checked so a row cannot silently drift
   *  onto different text than the one it was written to justify. */
  classes: string
  /** The class-(a) reason this note stays, in ADR 0034 §5's own terms. */
  reason: string
}

const TABLE: StandingNoteRow[] = [
  {
    file: 'apps/studio/src/pages/editor/brief/BriefView.tsx',
    line: 191,
    classes: 'w-note br-field__help',
    reason: 'field.help — the one-sentence description beside the input it names (ADR 0026).',
  },
  {
    file: 'apps/studio/src/pages/editor/brief/BriefView.tsx',
    line: 347,
    classes: 'w-note br-choice__help',
    reason:
      'choice.help — what ONE answer of a closed-choice field means, on the row it names (ADR 0192). The same class-(a) qualifier the field help above is, one level down: it says what picking this rung claims about the reader, which is the whole content of the choice.',
  },
  {
    file: 'apps/studio/src/pages/editor/brief/PhoneBrief.tsx',
    line: 227,
    classes: 'w-note phone-brief__fill-note',
    reason:
      'The whole `FillOutcome` component is only ever mounted once a file has been read (`{outcome ? <FillOutcome outcome={outcome} /> : …}`, PhoneBrief.tsx\'s own fill screen) — a caller\'s choice the JSX-local guard cannot see, the same limit `ProjectNodeView`\'s row states. This branch is the file\'s own reason it could not be read (`UnreadableBriefFileError`\'s sentence, `fileImports.ts`), a live fact about the file just chosen, not standing explanation.',
  },
  {
    file: 'apps/studio/src/pages/editor/brief/PhoneBrief.tsx',
    line: 230,
    classes: 'w-note phone-brief__fill-note',
    reason:
      'Same component-level condition as the row above — what the import found, in the desk\'s own words (`BriefView.tsx`\'s `BriefFileImport`, ADR 0046): which fields the file just chosen filled, a live consequence of that file, not standing explanation.',
  },
  {
    file: 'apps/studio/src/pages/editor/brief/PhoneBrief.tsx',
    line: 251,
    classes: 'w-note phone-brief__unplaced-text',
    reason:
      'A passage\'s own exact text, one per unplaced heading — the manifest-row shape, repeated by `.map()` the way `publishRecipes.ts`\'s checklist rows already are (a second mechanical limit on top of the row above\'s: the guard also stops at a `.map()` callback\'s own function boundary). Shown only once `outcome.unplaced.length > 0`, inside the same caller-guarded `FillOutcome`.',
  },
  {
    file: 'apps/studio/src/pages/editor/CraftTab.tsx',
    line: 406,
    classes: 'w-note ed-craft-pick-summary',
    reason: 'A method’s own one-line summary, the template-picker-caption shape (Word/Notion/Canva).',
  },
  {
    file: 'apps/studio/src/pages/editor/CraftTab.tsx',
    line: 418,
    classes: 'w-note ed-craft-pick-summary',
    reason:
      'The constraint rack’s own one-line summary, the same picker-caption shape as the method rows above it (ADR 0187).',
  },
  {
    file: 'apps/studio/src/pages/editor/CraftTab.tsx',
    line: 367,
    classes: 'w-note ed-craft-beat-note',
    reason:
      'A copy scaffold step’s own plain description, the same field-caption shape as the story sheet’s beats below, one per checklist row (ADR 0192).',
  },
  {
    file: 'apps/studio/src/pages/editor/CraftTab.tsx',
    line: 552,
    classes: 'w-note ed-craft-beat-note',
    reason: 'A beat’s own plain description, the field-caption shape, one per checklist row.',
  },
  {
    file: 'apps/studio/src/pages/editor/IdeatePanel.tsx',
    line: 70,
    classes: 'w-note ed-craft-pick-summary',
    reason:
      'A way-in’s own one-line summary, the same template-picker-caption shape as the row above it.',
  },
  {
    file: 'apps/studio/src/pages/editor/IdeatePanel.tsx',
    line: 281,
    classes: 'w-note ed-craft-note',
    reason: 'An instruction tied to the two words just drawn above it, not a standing explanation (census).',
  },
  {
    file: 'apps/studio/src/pages/editor/CraftTab.tsx',
    line: 756,
    classes: 'w-note ed-craft-constraint-summary',
    reason:
      'A constraint’s own one-line summary, the field-caption shape, one per row of the rack (ADR 0187).',
  },
  {
    file: 'apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx',
    line: 392,
    classes: 'w-note dl-overview__blurb',
    reason: 'A node’s own one-line summary in the overview list — the template-picker-caption shape.',
  },
  {
    file: 'apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx',
    line: 707,
    classes: 'w-note dl-head__blurb',
    reason:
      'Captions’ own node summary — the one blurb the 2026-08-21 census’s verdict did NOT move (its "pick a language" line is a unique, functional instruction the untimed-draft citation does not carry).',
  },
  {
    file: 'apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx',
    line: 773,
    classes: 'w-note dl-facts__src',
    reason:
      'The Speaking clock’s own pace-basis method line — ADR 0034 §5’s own named example ("the method line under a derived figure"), not an external citation, so the owner’s 2026-08-21 citation-prose note does not reach it.',
  },
  {
    file: 'apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx',
    line: 1521,
    classes: 'w-note dl-facts__src',
    reason:
      'Shorts to cut’s "Each duration is counted…" line — the census’s own named load-bearing method line, already the ONE shared pace-basis sentence (ADR 0042 §1), not a hand-written duplicate.',
  },
  {
    file: 'apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx',
    line: 424,
    classes: 'w-note dl-note',
    reason:
      'SourceOrigin’s "linked" branch — a field-consequence qualifier (census). The guard cannot see the enclosing function’s early-return by source.origin, which is the real conditional.',
  },
  {
    file: 'apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx',
    line: 432,
    classes: 'w-note dl-note',
    reason: 'SourceOrigin’s "none" branch — same field-consequence shape and the same mechanical limit as the row above.',
  },
  {
    file: 'apps/studio/src/pages/editor/InspectorTab.tsx',
    line: 1058,
    classes: 'w-note ed-insp-note-blurb',
    reason:
      'The declared note’s own one-sentence description, straight from the pack (`PublishRecipe.sectionNote.blurb`, ADR 0195) — the field-caption shape the Brief’s `field.help` row above already licenses, beside the field it names.',
  },
  {
    file: 'apps/studio/src/pages/editor/InspectorTab.tsx',
    line: 1674,
    classes: 'w-note ed-insp-note',
    reason:
      'The clock method line — ADR 0034 §5’s own named example of a value qualifier that stays. It states two clocks on a spoken Format and the reading one alone on a written Format (ADR 0169); either way it qualifies the value beside it.',
  },
  {
    file: 'apps/studio/src/pages/editor/packaging/PackagingView.tsx',
    line: 424,
    classes: 'w-note pk-field__note',
    reason:
      'The FTC sponsorship sentence — ADR 0034 §5’s own named example: it makes the "Add a sponsorship line" ACTION honest, not merely a general explanation.',
  },
  {
    file: 'apps/studio/src/pages/editor/packaging/PackagingView.tsx',
    line: 433,
    classes: 'w-note pk-field__note',
    reason: 'Whether THIS script marks a sponsor read — a live fact about the open document, not general explanation.',
  },
  {
    file: 'apps/studio/src/pages/editor/packaging/PackagingView.tsx',
    line: 481,
    classes: 'w-note pk-field__note',
    reason: 'The derived chapter count’s own method line (ADR 0004’s proxy-labelling rule).',
  },
  {
    file: 'apps/studio/src/pages/editor/packaging/PackagingView.tsx',
    line: 782,
    classes: 'w-note pk-field__note',
    reason: 'A labelled estimate beside the value it qualifies (ADR 0004) — visible-title/thumbnail-word counts.',
  },
  {
    file: 'apps/studio/src/pages/editor/packaging/PhonePackaging.tsx',
    line: 122,
    classes: 'w-note pk-field__note',
    reason:
      'A safe-area zone’s own cited sentence (PackagingPreview.tsx’s `estimateSource`), moved behind the zone’s own label on a phone (P3C fix, ADR 0247) instead of the desk’s always-visible `SafeZoneNotes` list — `Sheet`’s own children render only while `open` (`reveal !== null`) is true, the same caller-guard limit named for the Sponsorship line below.',
  },
  {
    file: 'apps/studio/src/pages/editor/packaging/PhonePackaging.tsx',
    line: 228,
    classes: 'w-note pk-field__note',
    reason:
      'The desk’s own chapter-count method line (PackagingView.tsx:481), on the phone’s pushed Chapters screen instead — guarded by `screen.kind === \'chapters\'` a level up, the shape this guard cannot see through a caller’s `if` (the ProjectNodeView.tsx precedent above); within that screen it always shows.',
  },
  {
    file: 'apps/studio/src/pages/editor/packaging/PhonePackaging.tsx',
    line: 301,
    classes: 'w-note pk-field__note',
    reason:
      'The desk’s own premiere-source note (PackagingView.tsx:619, ternary-guarded there by `profile.premiere ?`), on the phone’s pushed Premiere-time screen instead — guarded by `screen.kind === \'premiere\' && profile.premiere` a level up, the same caller-guard shape as the row above.',
  },
  {
    file: 'apps/studio/src/pages/editor/packaging/PhonePackaging.tsx',
    line: 747,
    classes: 'w-note pk-field__note',
    reason:
      'The desk’s own "This script marks a sponsor read" fact (PackagingView.tsx:433), read inside the phone’s Sponsorship-line window instead of always on the Description screen — the whole `SponsorshipWindow` component is only ever mounted by its caller’s `sponsorOpen ?` ternary, the class-(a) limit this guard’s own doc comment names for a component conditionally mounted by its caller.',
  },
  {
    file: 'apps/studio/src/pages/editor/VersionHistoryPanel.tsx',
    line: 330,
    classes: 'w-note ed-versions-restore-note',
    reason:
      'The one restore sentence (ADR 0236 S-14), inside `RestoreConfirm`, which its two callers mount only while a restore is being asked (`confirm.isConfirming`): the class-(a) limit this guard’s doc comment names for a component conditionally mounted by its caller. It says the true way back before the act (C-026).',
  },
  {
    file: 'apps/studio/src/pages/editor/InspectorTab.tsx',
    line: 1817,
    classes: 'w-note ed-insp-note',
    reason:
      'Whose limit the Length row above it counts against (ADR 0208) — the same value-qualifier shape as the clock method line, and the fact that makes the number readable as somebody else’s rule rather than the studio’s opinion.',
  },
  {
    file: 'apps/studio/src/pages/editor/packaging/CharacterCount.tsx',
    line: 164,
    classes: 'w-note pk-field__note',
    reason:
      'CapSource — the destination’s own published limit sentence under the field it caps (ADR 0208). A value qualifier, not explanation: it names whose number the counter above it is counting to, and the description’s two sources are the only place the character/byte divergence is stated.',
  },
  {
    file: 'apps/studio/src/pages/editor/ProjectNodeView.tsx',
    line: 115,
    classes: 'w-note ed-node-view__blurb',
    reason:
      'The whole component IS an honestly-empty state (its own file header: "for a project view whose DATA this project does not have") — a component-level empty state the JSX-local guard cannot see, only a caller\'s choice of WHICH view to mount.',
  },
  {
    file: 'apps/studio/src/pages/editor/ProjectNodeView.tsx',
    line: 116,
    classes: 'w-note ed-node-view__note',
    reason: 'Same component-level empty state as the row above — the reason a project type has nothing here.',
  },
  {
    file: 'apps/studio/src/pages/editor/publish/PublishView.tsx',
    line: 1016,
    classes: 'w-note pb-item__note',
    reason: 'A chosen document’s own live format/size, the manifest-row shape.',
  },
  {
    file: 'apps/studio/src/pages/editor/publish/PublishView.tsx',
    line: 1035,
    classes: 'w-note pb-folder__label',
    reason: 'The scope choice named directly above the checkbox list it describes.',
  },
  {
    file: 'apps/studio/src/pages/editor/publish/PublishView.tsx',
    line: 1075,
    classes: 'w-note pb-folder__label',
    reason: 'A folder group’s own one-line label, the manifest-row shape.',
  },
  {
    file: 'apps/studio/src/pages/editor/publish/PublishView.tsx',
    line: 1100,
    classes: 'w-note pb-item__note',
    reason: 'A checklist item’s own one-line description, the manifest-row shape (11 of these in publishRecipes.ts).',
  },
  {
    file: 'apps/studio/src/pages/editor/TensionStrip.tsx',
    line: 51,
    classes: 'w-note ed-tension-caption',
    reason:
      'The strip’s own short proxy-caption, in its empty branch — an early `if (!strip …) return …` the guard cannot see, not a discovered new violation.',
  },
  {
    file: 'apps/studio/src/pages/editor/TensionStrip.tsx',
    line: 61,
    classes: 'w-note ed-tension-caption',
    reason: 'The same short proxy-caption in the strip’s main branch — "a rough proxy" (ADR 0004).',
  },
  {
    file: 'apps/studio/src/pages/editor/TensionStrip.tsx',
    line: 85,
    classes: 'w-note ed-tension-method',
    reason:
      'The strip’s own method line — the census’s own named load-bearing example. No external citation rides with it (it is the studio’s own proxy, not a Netflix/BBC figure), so the owner’s 2026-08-21 citation-prose note does not reach it.',
  },
  {
    file: 'apps/studio/src/pages/help/HelpWindow.tsx',
    line: 92,
    classes: 'w-note hw-source',
    reason: 'Help rendering a page’s own "source" block — this IS destination 2 (ADR 0034), not an instance of the violation.',
  },
  {
    file: 'apps/studio/src/pages/preferences/PreferencesWindow.tsx',
    line: 146,
    classes: 'w-note pw-choice-blurb',
    reason: 'A radio option’s own one-line caption — Preferences IS destination 2 (ADR 0034), not an instance of the violation.',
  },
  {
    file: 'apps/studio/src/pages/preferences/PreferencesWindow.tsx',
    line: 226,
    classes: 'w-note pw-note',
    reason: 'The pace field’s own hint — Preferences is destination 2 by design.',
  },
  {
    file: 'apps/studio/src/pages/preferences/PreferencesWindow.tsx',
    line: 227,
    classes: 'w-note pw-note',
    reason: 'The pace field’s own citation — Preferences is destination 2 by design.',
  },
  {
    file: 'apps/studio/src/pages/editor/PreviewLens.tsx',
    line: 733,
    classes: 'w-note pv-estimate',
    reason:
      'The preview clock’s own method line — a value qualifier under a derived time (ADR 0051/0004), the same class-(a) shape as the teleprompter’s “an estimate” and the chapters’ proxy label. Everything longer moved to Help (id: preview) — the overlays’ own "never a file" captions were cut studio-wide (direction 16, register row 45).',
  },
  {
    file: 'apps/studio/src/pages/editor/AdCardLens.tsx',
    line: 279,
    classes: 'w-note ad-lens__note',
    reason:
      'The mock frame’s own line — rule 3 of the packaging preview (ADR 0024): every frame says it is a mock, and this one says what the card is drawn from and who really chooses what shows. It qualifies the drawing directly above it and is meaningless anywhere else, which is the class-(a) test; the general explanation of the lens is Help’s Preview row (ADR 0233).',
  },
  {
    file: 'apps/studio/src/pages/editor/AdCardLens.tsx',
    line: 280,
    classes: 'w-note ad-lens__note',
    reason:
      'Where the line above it comes from, dated, and what was not seen first-hand — the cited-source sentence ADR 0004 rides beside every stated fact, the same shape as the cap sentences under the Inspector’s count. It travels with the frame record, so the card and the pack cannot say two different things.',
  },
  {
    file: 'apps/studio/src/pages/account/AccountWindow.tsx',
    line: 461,
    classes: 'w-note w-note--loud is-error',
    reason:
      'The whole `ServiceProblem` component is only ever mounted where a field or an action has just failed (`a.notificationsFailed ? … : null`, `problemShown && …`, each call site\'s own failed flag) — a caller\'s choice of WHEN to mount it, the same limit `ProjectNodeView`\'s row states.',
  },
  {
    file: 'apps/studio/src/pages/account/AccountWindow.tsx',
    line: 462,
    classes: 'w-note is-error',
    reason: '`ServiceProblem`\'s own second line ("Try again later") — the same component-level condition as the row above.',
  },
  {
    file: 'apps/studio/src/pages/account/AccountWindow.tsx',
    line: 558,
    classes: 'w-note',
    reason:
      '`EmailChange` is itself mounted only mid-change (`emailPhase.kind === \'view\' ? … : <EmailChange a={a} />`), and this confirmation shows only on the one phase that follows a successful change (`if (emailPhase.kind === \'changed\') return …`) — two guards stacked above the JSX, neither the JSX-local check can see.',
  },
  {
    file: 'apps/studio/src/pages/account/AccountWindow.tsx',
    line: 615,
    classes: 'w-note',
    reason:
      'The whole `DeleteConfirmation` component is only ever mounted once the writer has pressed Delete account (`deleteOpen` on the desk, `page === \'delete\'` on the phone) — a caller\'s choice the JSX-local guard cannot see, the same limit `ProjectNodeView`\'s row states. This is the warning naming what is lost where another person is in a project the writer owns.',
  },
  {
    file: 'apps/studio/src/pages/account/AccountWindow.tsx',
    line: 619,
    classes: 'w-note',
    reason: 'Same component-level condition as the row above — the line over the names of the projects other people are in.',
  },
  {
    file: 'apps/studio/src/pages/account/AccountWindow.tsx',
    line: 627,
    classes: 'w-note',
    reason: 'Same component-level condition as the row above — the confirm-phrase instruction on the branch where another person is in an owned project.',
  },
  {
    file: 'apps/studio/src/pages/account/AccountWindow.tsx',
    line: 641,
    classes: 'w-note',
    reason: 'Same component-level condition as the rows above — the opening question on the branch where no other person is in an owned project.',
  },
  {
    file: 'apps/studio/src/pages/account/AccountWindow.tsx',
    line: 654,
    classes: 'w-note',
    reason: 'Same component-level condition as the rows above — the permanence warning on the plain branch.',
  },
  {
    file: 'apps/studio/src/pages/account/AccountWindow.tsx',
    line: 655,
    classes: 'w-note',
    reason:
      'Same component-level condition as the rows above — the confirm-phrase instruction on the plain branch (`DeleteConfirmation`\'s own duplicate of the row 607 instruction, reached on the other branch).',
  },
  {
    file: 'apps/studio/src/pages/account/AccountWindow.tsx',
    line: 751,
    classes: 'w-note pw-choice-blurb',
    reason:
      'Each option\'s own one-line caption, from `NOTIFICATION_CHOICES`\'s own templated row — the Preferences choice row\'s shape, in the words of `notification-settings.md` rows 4, 6 and 8 (ADR 0237 C-2), now one row templated over the pack\'s own list rather than one hand-written paragraph per choice.',
  },
  {
    file: 'apps/studio/src/pages/account/EmailCodeStep.tsx',
    line: 140,
    classes: 'w-note',
    reason:
      'The code step\'s line naming the address the code went to, with "Edit email address" beside it (`sign-in-with-an-emailed-code.md` rows 10 and 11, ADR 0237 C-2) — a live status of this step, not an explanation. The whole component is mounted only while its caller is at the code step, the limit this guard names: it cannot see a guard one level up.',
  },
  {
    file: 'apps/studio/src/pages/account/EmailCodeStep.tsx',
    line: 187,
    classes: 'w-note acct-resend',
    reason:
      '"Didn’t receive a code?" before its "Resend" (`sign-in-with-an-emailed-code.md` rows 14 and 15, ADR 0237 C-2) — the label of the one control on its line, mounted only with the code step, as the row above.',
  },
  {
    file: 'apps/studio/src/pages/editor/SaveStatus.tsx',
    line: 47,
    classes: 'w-note basis-card__formula',
    reason:
      'The status panel\'s heading, "All changes saved" (`working-offline-on-a-shared-item.md` row 2, S-12b) — a live status, inside the `<details>` that "Saved" opens, so it shows only once the person opens it; the guard cannot see a `<details>` as a condition.',
  },
  {
    file: 'apps/studio/src/pages/library/TrashCard.tsx',
    line: 168,
    classes: 'w-note trash-retention',
    reason:
      'How long a shared project stays in the Trash, in Drive\'s words (`deleting-a-shared-item.md` row 13, S-12b) — the policy the server keeps, stated where the items it applies to are listed, and shown only while the Trash holds a shared project (`TrashPage.tsx`), the guard one level up this file names.',
  },
  {
    file: 'apps/studio/src/pages/share/OfflineChangesWindow.tsx',
    line: 47,
    classes: 'w-note acct-value',
    reason:
      'The question\'s one sentence, what Discard & Sign out does (`working-offline-on-a-shared-item.md` row 25, S-12b) — a confirmation\'s own words, in a window opened only when Sign out finds work not yet sent.',
  },
  {
    file: 'apps/studio/src/pages/share/OfflineChangesWindow.tsx',
    line: 77,
    classes: 'w-note acct-value',
    reason:
      'The list\'s one sentence, what its rows are for (`working-offline-on-a-shared-item.md` row 33, S-12b) — in a window opened only from Show changes or the banner\'s Tap to review.',
  },
]

const ROOT = resolve(process.cwd(), '../..')
const PAGES_ROOT = 'apps/studio/src/pages'

function sourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      out.push(...sourceFiles(full))
      continue
    }
    if (!/\.tsx$/.test(entry) || /\.(test|spec)\.tsx$/.test(entry)) continue
    out.push(full)
  }
  return out
}

function literalValue(attribute: ts.JsxAttribute): string | null {
  const init = attribute.initializer
  if (!init) return null
  if (ts.isStringLiteral(init)) return init.text
  if (ts.isJsxExpression(init) && init.expression) {
    const inner = init.expression
    if (ts.isStringLiteral(inner) || ts.isNoSubstitutionTemplateLiteral(inner)) return inner.text
  }
  return null
}

/** Is this JSX element the right side of `cond && …` or a branch of `cond ? … : …`,
 *  in the SAME expression? The stated mechanical limit: an `if`/early-return guard, or
 *  a whole component only ever mounted conditionally by its caller, is invisible here —
 *  those rows carry that limit in their own `reason` in `TABLE`. */
function isGuarded(node: ts.Node): boolean {
  let cur: ts.Node = node
  for (let steps = 0; steps < 40; steps++) {
    const parent: ts.Node | undefined = cur.parent
    if (!parent) return false
    if (
      ts.isBinaryExpression(parent) &&
      parent.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken &&
      parent.right === cur
    ) {
      return true
    }
    if (ts.isConditionalExpression(parent) && (parent.whenTrue === cur || parent.whenFalse === cur)) {
      return true
    }
    if (
      ts.isReturnStatement(parent) ||
      ts.isVariableStatement(parent) ||
      ts.isFunctionDeclaration(parent) ||
      ts.isArrowFunction(parent) ||
      ts.isSourceFile(parent)
    ) {
      return false
    }
    cur = parent
  }
  return false
}

interface Hit {
  relativePath: string
  line: number
  classes: string
}

function scan(file: string, relativePath: string): Hit[] {
  const text = readFileSync(file, 'utf8')
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const hits: Hit[] = []
  const lineOf = (node: ts.Node): number =>
    source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1

  function walk(node: ts.Node): void {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName)) {
      const tag = node.tagName.text
      if (tag === 'p' || tag === 'span') {
        const classAttr = node.attributes.properties.find(
          (property): property is ts.JsxAttribute =>
            ts.isJsxAttribute(property) && ts.isIdentifier(property.name) && property.name.text === 'className',
        )
        const value = classAttr ? literalValue(classAttr) : null
        if (value) {
          const tokens = value.split(/\s+/).filter(Boolean)
          const hasWNote = tokens.some((token) => token === 'w-note' || token.startsWith('w-note--'))
          if (hasWNote && !isGuarded(node)) {
            hits.push({ relativePath, line: lineOf(node), classes: value })
          }
        }
      }
    }
    ts.forEachChild(node, walk)
  }
  walk(source)
  return hits
}

function everyHit(): Hit[] {
  const out: Hit[] = []
  for (const file of sourceFiles(join(ROOT, PAGES_ROOT))) {
    out.push(...scan(file, relative(ROOT, file)))
  }
  return out
}

describe('standing prose: every unconditional .w-note is a declared, reasoned row (owner directive, 2026-08-21)', () => {
  it('no undeclared standing prose', () => {
    const hits = everyHit()
    const undeclared = hits.filter(
      (hit) => !TABLE.some((row) => row.file === hit.relativePath && row.line === hit.line),
    )
    expect(
      undeclared.map((hit) => `${hit.relativePath}:${hit.line} — ${hit.classes}`),
      'an unconditional .w-note with no row in TABLE — either it is a genuine class-(a) qualifier and needs a row naming why, or it is standing explanation and belongs in Help instead (research/view-headers-and-standing-explainers.md)',
    ).toEqual([])
  })

  it('no stale row — a row whose line no longer carries the .w-note it was written for', () => {
    const hits = everyHit()
    const stale = TABLE.filter(
      (row) => !hits.some((hit) => hit.relativePath === row.file && hit.line === row.line && hit.classes === row.classes),
    )
    expect(
      stale.map((row) => `${row.file}:${row.line} — ${row.classes}`),
      'a TABLE row naming a line that no longer carries that exact standing .w-note — the text moved, was deleted, or the file changed shape; delete the row rather than leaving a licence nothing needs',
    ).toEqual([])
  })

  it('every row carries a real reason, and no row is declared twice', () => {
    for (const row of TABLE) {
      expect(row.reason.length, `${row.file}:${row.line} has no reason`).toBeGreaterThan(20)
    }
    const keys = TABLE.map((row) => `${row.file}:${row.line}`)
    expect(keys).toEqual([...new Set(keys)])
  })
})
