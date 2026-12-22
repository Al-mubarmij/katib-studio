import { projectViewTitle, type ProjectViewId } from './projectTreeModel'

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
 * It arrives with the project views (`projectViews.ts`), since a document that opens never shows it.
 *
 * Precedent: research/empty-states-and-honest-absence.md — the honest-absence card
 * form this view transcribes.
 */
interface ProjectNodeViewProps {
  view: ProjectViewId
}

/** What each view is for, and why this project has nothing in it. Its name is `projectViewTitle`. */
const VIEWS: Record<ProjectViewId, { blurb: string; note: string }> = {
  terms: {
    blurb:
      'The words this project spells its own way: the people in it, the places, and any term it coined.',
    note: 'This kind of project keeps no list of its own names, so there is nothing to add here.',
  },
  // The job's whole keyword set (ADR 0229), beside Names and terms because it is the
  // other list the job keeps about its own words.
  keywords: {
    blurb:
      'Every keyword in this job, and under each one every section and every marked passage that carries it, across all its documents.',
    note: 'This kind of project gathers no keywords, so there is nothing to read across it here.',
  },
  brief: {
    blurb:
      'The few plain lines this piece is decided by: the one idea, who it is for, what they should do, and the angle.',
    note: 'This kind of project declares no brief fields, so there is nothing to fill in here.',
  },
  packaging: {
    blurb:
      'The words around the piece before anyone reads or watches it: title options, thumbnail text, the description and its fold, chapters, tags, and the pinned comment.',
    note: 'This kind of project declares no destination, so none of those limits or rules exist for it.',
  },
  deliverables: {
    blurb:
      'What the edit needs, derived from the script you already wrote: shot list, on-screen text, quote cards, untimed captions, translations, pronunciation, and the shorts to cut.',
    note: 'This kind of project declares no outputs, so there is nothing to derive.',
  },
  // A Material's reading surface has no pack record behind it — it has a RECORD, and
  // this is what the writer sees when that record has gone (removed while its view was
  // open). It says so plainly rather than showing an empty page (ADR 0031).
  material: {
    blurb:
      'One source at the size it really is: the document you pasted in, what it said word for word, and what may be done with it.',
    note: 'That source is no longer in this project. Open another from Materials in the tree.',
  },
  publish: {
    blurb:
      'The project’s finished material as one folder to hand to somebody else: the script, the packaging text and what the edit needs, with your own working notes held back.',
    note: 'This kind of project declares no handoff recipe, so there is no folder to make.',
  },
  sequence: {
    blurb:
      'The order these are meant to be read in, how far apart they go, and why each one is there.',
    note: 'This kind of project declares no sequence, so there is nothing to put in order here.',
  },
}

export function ProjectNodeView({ view }: ProjectNodeViewProps) {
  const content = VIEWS[view]
  return (
    <div className="ed-node-view">
      <div className="ed-node-view__card">
        <h1 className="w-page-title ed-node-view__title">{projectViewTitle(view)}</h1>
        <p className="w-note ed-node-view__blurb">{content.blurb}</p>
        <p className="w-note ed-node-view__note">{content.note}</p>
      </div>
    </div>
  )
}
