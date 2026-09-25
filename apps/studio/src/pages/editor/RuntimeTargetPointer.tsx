/**
 * WHERE THE RUNTIME TARGET LIVES, SAID ON THE TWO SURFACES WRITERS HUNTED ON
 * (F6, C-051; ADR 0050 §6b).
 *
 * The production run recorded a writer looking for "how long should this video be"
 * across two sittings — the Brief first, then Packaging, then giving up — while the
 * number sat in the Inspector's Document card, where it has been since Phase 4 and
 * where ADR 0013 says it belongs: one fact, one home. So the fact does not move and it
 * is not duplicated. The two surfaces that were searched get a POINTER to its real home.
 *
 * WHY IT IS ONE COMPONENT AND NOT TWO SENTENCES. The Brief and Packaging would otherwise
 * write the same pointer twice and drift, which is the failure `commandFacts.ts` was
 * created for after F5 found the toolbar carrying its own copy of the registry's labels.
 * `RUNTIME_TARGET_LABEL` is also the Inspector row's OWN label (`InspectorTab.tsx`), so
 * a rename of the row cannot leave a pointer naming a row that no longer exists. The
 * three owning tests pin it from both ends: `TargetsAndOutline.test.tsx` reads the label
 * off the rendered row, and `BriefView.test.tsx` / `PackagingView.test.tsx` each press
 * the pointer and assert it lands on that row's field.
 *
 * WHY IT TAKES THE WRITER THERE RATHER THAN ONLY POINTING. The studio already answers
 * this shape twice: the canvas's role marker reveals the Inspector's Role select
 * (`EditorPage`'s `editSectionRole` — "the marker is the way in; the select is still the
 * place"), and the Arabic pace caution's "Set your own pace" reveals and focuses the
 * Preferences field (ADR 0042 §2). This is the same move, reusing the same reveal, and
 * it is deliberately NOT a second editable copy of the number.
 *
 * The sentence names the home in words too, because a pointer that only works when you
 * press it is no use to a writer reading the page, and Help already writes this exact
 * form for the section-role fact: "Set it in Properties ▸ Inspector".
 */

import { withPathSeparators } from '@/shared/PathSeparator'

/** The Inspector row's own label. Read by the row and by the pointer's control. */
export const RUNTIME_TARGET_LABEL = 'Runtime target'

/**
 * The pointer itself. It opens in the writer's own words — the thing they were hunting
 * for — rather than the studio's name for it, because the name is what they did not
 * have; the control beside it supplies that name. The document's word is the kind of
 * project's own (`mainDocumentWordFor`, pack data), never "script" written here.
 */
export const runtimeTargetHome = (documentWord: string): string =>
  `How long it should run is set with the ${documentWord}, in Properties > Inspector under Document.`

/** The control's whole accessible name: it must still say what it does out of context. */
export const RUNTIME_TARGET_SHOW = `Show the ${RUNTIME_TARGET_LABEL.toLowerCase()}`

interface RuntimeTargetPointerProps {
  /**
   * The surface's own class beside `w-note`, so each page keeps its own spacing. The
   * note is CHROME: it goes where the page already puts explanatory text, and never
   * pushes real content down (F6's fold rule, ADR 0050 §5).
   */
  className: string
  /** What this kind of project calls the document the target belongs to ("script"). */
  documentWord: string
  /** Reveal the Inspector and put the keyboard in the target field. */
  onShow: () => void
}

export function RuntimeTargetPointer({ className, documentWord, onShow }: RuntimeTargetPointerProps) {
  return (
    <p className={`w-note ${className}`}>
      {/* The sentence stays a plain string (tests read it); the separator is wrapped
          at render for the accessibility tree (ADR 0147). */}
      {withPathSeparators(runtimeTargetHome(documentWord))}{' '}
      <button type="button" className="ed-link" onClick={onShow}>
        {RUNTIME_TARGET_SHOW}
      </button>
    </p>
  )
}
