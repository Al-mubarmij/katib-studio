/**
 * The Materials tab — research/reference kept as a first-class LINKED sibling of the
 * draft (roadmap Phase 1), NOT a generic notes bin. It is a vertical list of material
 * items: a source, a quote, an excerpt, a link — each addressable by a stable id, which
 * is what lets a section be linked to the material it rests on (lineage.ts). The current
 * record is section-level; exact source spans and written ranges are future work. Each
 * card therefore says where its source is actually used, and a click goes straight there.
 *
 * Deliberately NOT the manuscript: materials never count toward the word count, the
 * runtime readout, the export, or the back-catalogue search — those read only section
 * title/body. No scores, no colour verdicts (ADR 0004). `dir="auto"` so EN and AR both
 * read correctly. Each item is a grouping CARD (a card border is fine — the flat-field
 * rule forbids borders on the *fields*, which stay transparent, not on the card).
 */
import { useRef } from 'react'
import { type Lineage, type MaterialItem, type Section } from '@katib/core'
import { useAutoGrow } from '@/shared/autoGrow'
import './coverage.css'

interface MaterialsTabProps {
  /** The active document's materials (missing on older docs → treated as []). */
  materials: MaterialItem[]
  onAdd: () => void
  onEdit: (id: string, patch: { title?: string; source?: string; body?: string }) => void
  onRemove: (id: string) => void
  /** Which material feeds which section (missing on older docs → treated as []). */
  links: Lineage[]
  /** The document's sections, so a link can be shown by NAME rather than by id. */
  sections: Section[]
  /** Jump to a section — the binder's own jump, so there is one scrolling mechanism. */
  onJump: (sectionId: string) => void
  /** Take one link off ("this doesn't feed that after all"). The words on both ends stay. */
  onUnlink: (linkId: string) => void
}

function RemoveIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M7 7l10 10M17 7L7 17" strokeLinecap="round" />
    </svg>
  )
}

interface MaterialCardProps {
  material: MaterialItem
  onEdit: (id: string, patch: { title?: string; source?: string; body?: string }) => void
  onRemove: (id: string) => void
  /** This material's links, already resolved to the sections they point at. */
  linked: { linkId: string; sectionId: string; title: string }[]
  onJump: (sectionId: string) => void
  onUnlink: (linkId: string) => void
}

function MaterialCard({
  material,
  onEdit,
  onRemove,
  linked,
  onJump,
  onUnlink,
}: MaterialCardProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  // Auto-grow to fit content — no inner scrollbar (mirrors the manuscript's
  // other material textareas, through the ONE shared observer/listener rather
  // than one per material card (see shared/autoGrow.ts).
  useAutoGrow(bodyRef, [material.body])

  const label = material.title || 'Untitled material'
  // A research card is a mini-form, so each field carries a persistent, quiet
  // label tied to its input (NN/g + Apple HIG: a label must not just restate the
  // field and then vanish, which a "Title" placeholder does). The fields stay flat
  // — the card is the only border. Ids are namespaced by the material's stable id.
  const titleId = `mat-${material.id}-title`
  const sourceId = `mat-${material.id}-source`
  const bodyId = `mat-${material.id}-body`

  return (
    <li className="ed-material">
      <div className="ed-material-head">
        <div className="ed-field ed-field--title">
          <label className="ed-field-label" htmlFor={titleId}>
            Title
          </label>
          <input
            id={titleId}
            className="ed-material-title"
            value={material.title}
            dir="auto"
            placeholder="e.g. a report or interview"
            onChange={(e) => onEdit(material.id, { title: e.target.value })}
          />
        </div>
        <button
          type="button"
          className="ed-material-remove"
          aria-label={`Remove ${label}`}
          onClick={() => onRemove(material.id)}
        >
          <RemoveIcon />
        </button>
      </div>
      <div className="ed-field">
        <label className="ed-field-label" htmlFor={sourceId}>
          Source
        </label>
        <input
          id={sourceId}
          className="ed-material-source"
          value={material.source}
          dir="auto"
          placeholder="Link or citation"
          onChange={(e) => onEdit(material.id, { source: e.target.value })}
        />
      </div>
      <div className="ed-field">
        <label className="ed-field-label" htmlFor={bodyId}>
          Notes
        </label>
        <textarea
          ref={bodyRef}
          id={bodyId}
          className="ed-material-body"
          value={material.body}
          dir="auto"
          rows={1}
          placeholder="Quote, excerpt, or note…"
          onChange={(e) => onEdit(material.id, { body: e.target.value })}
        />
      </div>

      {/* Where this source is actually used. A plain sentence, not a badge: the point
          is to be able to READ your research back ("what did I do with this?") and to
          get to the writing in one click. A material nobody has used yet says so
          plainly rather than showing nothing — an absence you can see is a fact. */}
      {linked.length === 0 ? (
        <p className="ed-material-links is-bare">Not linked yet</p>
      ) : (
        <p className="ed-material-links">
          <span className="ed-material-links-key">Linked to:</span>
          {linked.map((link) => (
            <span key={link.linkId} className="ed-material-link">
              <button
                type="button"
                className="ed-material-link-open"
                dir="auto"
                aria-label={`Go to ${link.title}`}
                onClick={() => onJump(link.sectionId)}
              >
                {link.title}
              </button>
              <button
                type="button"
                className="ed-material-link-remove"
                aria-label={`Unlink ${label} from ${link.title}`}
                onClick={() => onUnlink(link.linkId)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </span>
          ))}
        </p>
      )}
    </li>
  )
}

export function MaterialsTab({
  materials,
  onAdd,
  onEdit,
  onRemove,
  links,
  sections,
  onJump,
  onUnlink,
}: MaterialsTabProps) {
  // Resolve each link to the section it points at, ONCE for the whole list. A link
  // whose section is gone (removed, sitting in the Cuts tray) simply doesn't show —
  // it is never deleted, so the moment that section comes back, so does the line.
  const byMaterial = new Map<string, { linkId: string; sectionId: string; title: string }[]>()
  const sectionTitles = new Map(sections.map((s) => [s.id, s.title.trim() || 'Untitled section']))
  for (const link of links) {
    const title = sectionTitles.get(link.sectionId)
    if (title === undefined) continue
    const list = byMaterial.get(link.materialId) ?? []
    list.push({ linkId: link.id, sectionId: link.sectionId, title })
    byMaterial.set(link.materialId, list)
  }

  return (
    <div className="ed-materials">
      {materials.length === 0 ? (
        <p className="ed-materials-empty">
          No materials yet. Keep research, sources, and quotes here, alongside this draft.
        </p>
      ) : (
        <ul className="ed-materials-list">
          {materials.map((m) => (
            <MaterialCard
              key={m.id}
              material={m}
              onEdit={onEdit}
              onRemove={onRemove}
              linked={byMaterial.get(m.id) ?? []}
              onJump={onJump}
              onUnlink={onUnlink}
            />
          ))}
        </ul>
      )}
      <button type="button" className="ed-materials-add" onClick={onAdd}>
        Add material
      </button>
    </div>
  )
}
