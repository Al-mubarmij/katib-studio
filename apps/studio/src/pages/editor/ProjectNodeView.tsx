import { type ProjectViewId } from './projectTreeModel'

/**
 * The middle pane for a project node whose view a LATER phase builds — Brief,
 * Packaging, Deliverables (ADR 0023).
 *
 * These are real, reachable destinations now, and they are honestly empty: each one
 * names what it is for and says plainly that it is not built yet. No invented fields,
 * no dead controls, no placeholder data that could be mistaken for the writer's own
 * (ADR 0004). The alternative — hiding the nodes until their phase lands — would make
 * the project tree lie about the shape of the project.
 */
interface ProjectNodeViewProps {
  view: ProjectViewId
}

const VIEWS: Record<ProjectViewId, { title: string; blurb: string; note: string }> = {
  brief: {
    title: 'Brief',
    blurb:
      'The short shared orientation for this project — who it is for, what it should leave them with, and the decisions the whole project has to keep.',
    note: 'Not built yet. It arrives with the Brief, targets and outline work.',
  },
  packaging: {
    title: 'Packaging',
    blurb:
      'The video’s first impression: title options, thumbnail text, the description and its fold, chapters, tags, and the pinned comment. What you set here pins to the promise strip while you write.',
    note: 'Not built yet. It arrives with the Packaging work.',
  },
  deliverables: {
    title: 'Deliverables',
    blurb:
      'What the edit needs, derived from the script you already wrote: shot list, on-screen text, quote cards, untimed captions, pronunciation, and the shorts to cut.',
    note: 'Not built yet. It arrives with the Deliverables work.',
  },
}

export function ProjectNodeView({ view }: ProjectNodeViewProps) {
  const content = VIEWS[view]
  return (
    <div className="ed-node-view">
      <div className="ed-node-view__card">
        <h2 className="ed-node-view__title">{content.title}</h2>
        <p className="ed-node-view__blurb">{content.blurb}</p>
        <p className="ed-node-view__note">{content.note}</p>
      </div>
    </div>
  )
}
