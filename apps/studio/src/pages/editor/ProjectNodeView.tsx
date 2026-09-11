import { type ProjectViewId } from './projectTreeModel'

/**
 * The middle pane for a project view whose DATA this project does not have.
 *
 * Every one of these views is built. What each of them needs is a pack record declared
 * by the project's TYPE — a destination for Packaging (ADR 0024), a set of outputs for
 * Deliverables (ADR 0025), a set of fields for the Brief (ADR 0026), a recipe for
 * Publish (ADR 0027) — and a type that declares none has nothing behind that view.
 *
 * So this says exactly that, rather than the older "not built yet", which was true
 * when the nodes were placeholders and became a lie the moment their phases shipped.
 * It is honestly empty: it names what the view is for and says plainly why this
 * project has nothing in it. No invented fields, no dead controls, no placeholder data
 * that could be mistaken for the writer's own (ADR 0004).
 *
 * Precedent: research/empty-states-and-honest-absence.md — the honest-absence card
 * form this view transcribes.
 */
interface ProjectNodeViewProps {
  view: ProjectViewId
}

/**
 * The writer-facing NAME of each middle-pane view, in one place.
 *
 * It was already here — this map has carried the name of every `ProjectViewId` since
 * the honestly-empty card was written — so F6 exported it rather than writing a second
 * list. Its one other reader is `EditorPage`, which names the `main` landmark with it
 * when a project view is what the middle is showing (ADR 0013: one fact, one home).
 */
const VIEWS: Record<ProjectViewId, { title: string; blurb: string; note: string }> = {
  terms: {
    title: 'Names and terms',
    blurb:
      'The words this project spells its own way: the people in it, the places, and any term it coined.',
    note: 'This kind of project keeps no list of its own names, so there is nothing to add here.',
  },
  // The job's whole keyword set (ADR 0229), beside Names and terms because it is the
  // other list the job keeps about its own words.
  keywords: {
    title: 'Keywords',
    blurb:
      'Every keyword in this job, and under each one every section and every marked passage that carries it, across all its documents.',
    note: 'This kind of project gathers no keywords, so there is nothing to read across it here.',
  },
  brief: {
    title: 'Brief',
    blurb:
      'The few plain lines this piece is decided by: the one idea, who it is for, what they should do, and the angle.',
    note: 'This kind of project declares no brief fields, so there is nothing to fill in here.',
  },
  packaging: {
    title: 'Packaging',
    blurb:
      'The words around the piece before anyone reads or watches it: title options, thumbnail text, the description and its fold, chapters, tags, and the pinned comment.',
    note: 'This kind of project declares no destination, so none of those limits or rules exist for it.',
  },
  deliverables: {
    title: 'Deliverables',
    blurb:
      'What the edit needs, derived from the script you already wrote: shot list, on-screen text, quote cards, untimed captions, translations, pronunciation, and the shorts to cut.',
    note: 'This kind of project declares no outputs, so there is nothing to derive.',
  },
  // A Material's reading surface has no pack record behind it — it has a RECORD, and
  // this is what the writer sees when that record has gone (removed while its view was
  // open). It says so plainly rather than showing an empty page (ADR 0031).
  material: {
    title: 'Source',
    blurb:
      'One source at the size it really is: the document you pasted in, what it said word for word, and what may be done with it.',
    note: 'That source is no longer in this project. Open another from Materials in the tree.',
  },
  publish: {
    title: 'Hand off',
    blurb:
      'The project’s finished material as one folder to hand to somebody else: the script, the packaging text and what the edit needs, with your own working notes held back.',
    note: 'This kind of project declares no handoff recipe, so there is no folder to make.',
  },
  // LAST on purpose: the two integration walks that open every declared view in turn
  // (`wayBackAndMarking`, `handoffHasAHome`) read this object's own key order, and this
  // is the one view that lives in a different KIND of project — so it comes after the
  // views a video project has, and the walk switches projects once, at the end.
  sequence: {
    title: 'Sequence',
    blurb:
      'The order these are meant to be read in, how far apart they go, and why each one is there.',
    note: 'This kind of project declares no sequence, so there is nothing to put in order here.',
  },
}

/** What this view is CALLED — see `VIEWS` above. */
export function projectViewTitle(view: ProjectViewId): string {
  return VIEWS[view].title
}

/**
 * EVERY view that can fill the middle, as a runtime list.
 *
 * `ProjectViewId` is a TypeScript union, so nothing can walk it at run time — and F6's
 * way-back rule (C-045) has to hold for every one of them, not for the five somebody
 * remembered. This is `VIEWS`' own key list, and `VIEWS` is a `Record<ProjectViewId, …>`,
 * so a seventh view cannot be added to the union without appearing here, and the guard
 * that walks it (`app/wayBackAndMarking.integration.test.tsx`) fails until that view has a
 * way to be opened and a way back out.
 */
export const PROJECT_VIEW_IDS = Object.keys(VIEWS) as ProjectViewId[]

export function ProjectNodeView({ view }: ProjectNodeViewProps) {
  const content = VIEWS[view]
  return (
    <div className="ed-node-view">
      <div className="ed-node-view__card">
        <h1 className="w-page-title ed-node-view__title">{content.title}</h1>
        <p className="w-note ed-node-view__blurb">{content.blurb}</p>
        <p className="w-note ed-node-view__note">{content.note}</p>
      </div>
    </div>
  )
}
