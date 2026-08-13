/**
 * The Materials tab — research/reference kept as a first-class LINKED sibling of the
 * draft (roadmap Phase 1), NOT a generic notes bin. It is a vertical list of material
 * items: a source, a quote, an excerpt, a link — each addressable by a stable id, which
 * is what lets a section be linked to the material it rests on (lineage.ts). It records
 * both section-level lineage and explicit source-passage ↔ manuscript-range links. Each
 * card says where its source is actually used, and a click goes straight there.
 *
 * Deliberately NOT the manuscript: materials never count toward the word count, the
 * runtime readout, the export, or the back-catalogue search — those read only section
 * title/body. No scores, no colour verdicts (ADR 0004). `dir="auto"` so EN and AR both
 * read correctly. Each item is a grouping CARD (a card border is fine — the flat-field
 * rule forbids borders on the *fields*, which stay transparent, not on the card).
 */
import { useEffect, useRef, useState } from 'react'
import {
  graphemeBoundaries,
  type Lineage,
  type MaterialItem,
  type MaterialPassageLink,
  type Section,
} from '@katib/core'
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
  passageLinks?: MaterialPassageLink[]
  passageTarget?: { sectionId: string; start: number; end: number; quote: string } | null
  onCancelPassageTarget?: () => void
  onLinkPassage?: (materialId: string, start: number, end: number) => string | null
  onJumpPassage?: (link: MaterialPassageLink) => void
  onUnlinkPassage?: (linkId: string) => void
  onRepinMaterialPassage?: (linkId: string, materialId: string, start: number, end: number) => void
  sourceJumpLinkId?: string | null
  onSourceJumpHandled?: () => void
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
  materialOrdinal: number
  onEdit: (id: string, patch: { title?: string; source?: string; body?: string }) => void
  onRemove: (id: string) => void
  /** This material's links, already resolved to the sections they point at. */
  linked: { linkId: string; sectionId: string; title: string }[]
  onJump: (sectionId: string) => void
  onUnlink: (linkId: string) => void
  passageLinks: MaterialPassageLink[]
  passageTarget: MaterialsTabProps['passageTarget']
  onLinkPassage?: (materialId: string, start: number, end: number) => string | null
  onJumpPassage?: (link: MaterialPassageLink) => void
  onUnlinkPassage?: (linkId: string) => void
  onRepinMaterialPassage?: (linkId: string, materialId: string, start: number, end: number) => void
  sourceJumpLinkId?: string | null
  onSourceJumpHandled?: () => void
}

function MaterialCard({
  material,
  materialOrdinal,
  onEdit,
  onRemove,
  linked,
  onJump,
  onUnlink,
  passageLinks,
  passageTarget,
  onLinkPassage,
  onJumpPassage,
  onUnlinkPassage,
  onRepinMaterialPassage,
  sourceJumpLinkId,
  onSourceJumpHandled,
}: MaterialCardProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const [sourceSelection, setSourceSelection] = useState<{ start: number; end: number } | null>(null)
  const [createdLinkFocusId, setCreatedLinkFocusId] = useState<string | null>(null)
  const passageListRef = useRef<HTMLUListElement>(null)
  const pendingPassageFocusRef = useRef<string | null | undefined>(undefined)
  const readSelection = (): { start: number; end: number } | null => {
    const field = bodyRef.current
    if (!field) return null
    const { selectionStart: start, selectionEnd: end } = field
    const boundaries = graphemeBoundaries(material.body)
    return end > start && boundaries.has(start) && boundaries.has(end) ? { start, end } : null
  }
  useEffect(() => {
    const target = pendingPassageFocusRef.current
    if (target === undefined) return
    pendingPassageFocusRef.current = undefined
    if (target === null) bodyRef.current?.focus()
    else [...(passageListRef.current?.querySelectorAll<HTMLElement>('[data-passage-link-id]') ?? [])]
      .find((item) => item.dataset.passageLinkId === target)
      ?.querySelector<HTMLButtonElement>('button')
      ?.focus()
  }, [passageLinks])
  useEffect(() => {
    if (!createdLinkFocusId) return
    const row = [...(passageListRef.current?.querySelectorAll<HTMLElement>('[data-passage-link-id]') ?? [])]
      .find((item) => item.dataset.passageLinkId === createdLinkFocusId)
    if (!row) return
    row.querySelector<HTMLButtonElement>('button')?.focus()
    setCreatedLinkFocusId(null)
  }, [createdLinkFocusId, passageLinks])
  useEffect(() => {
    const link = passageLinks.find((candidate) => candidate.id === sourceJumpLinkId)
    if (!link) return
    bodyRef.current?.focus()
    if (link.material.state === 'attached') bodyRef.current?.setSelectionRange(link.material.start, link.material.end)
    bodyRef.current?.scrollIntoView({ block: 'nearest' })
    onSourceJumpHandled?.()
  }, [sourceJumpLinkId, passageLinks, onSourceJumpHandled])

  // Auto-grow to fit content — no inner scrollbar (mirrors the manuscript's
  // other material textareas, through the ONE shared observer/listener rather
  // than one per material card (see shared/autoGrow.ts).
  useAutoGrow(bodyRef, [material.body])

  const label = material.title.trim() || 'Untitled material'
  const materialSubject = `Material ${materialOrdinal}: ${label}`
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
          onChange={(e) => {
            setSourceSelection(null)
            onEdit(material.id, { body: e.target.value })
          }}
          onSelect={() => setSourceSelection(readSelection())}
        />
      </div>

      {passageTarget ? (
        <button
          type="button"
          disabled={!sourceSelection}
          aria-label={`Link selected source passage in ${materialSubject} to manuscript “${passageTarget.quote}”`}
          onClick={() => {
            if (!sourceSelection) return
            const linkId = onLinkPassage?.(material.id, sourceSelection.start, sourceSelection.end)
            if (linkId) setCreatedLinkFocusId(linkId)
          }}
        >
          Link selection from {label}
        </button>
      ) : null}

      {passageLinks.length > 0 ? (
        <ul ref={passageListRef} className="ed-material-passage-links" aria-label={`Passage links for ${label}`}>
          {passageLinks.map((link, index) => (
            <li key={link.id} data-passage-link-id={link.id}>
              <p dir="auto">Source: “{link.material.quote}”</p>
              <p dir="auto">Manuscript: “{link.manuscript.quote}”</p>
              <p>{link.material.state === 'attached' ? 'Source attached' : 'Source detached'} · {link.manuscript.state === 'attached' ? 'Manuscript attached' : 'Manuscript detached'}</p>
              <button type="button" aria-label={`Go to manuscript “${link.manuscript.quote}” linked from “${link.material.quote}” in ${label}, link ${index + 1}`} onClick={() => onJumpPassage?.(link)}>Go to manuscript</button>
              {link.material.state === 'detached' ? (
                <button
                  type="button"
                  disabled={!sourceSelection}
                  aria-label={`Reattach source “${link.material.quote}” in ${label} for manuscript “${link.manuscript.quote}”, link ${index + 1}`}
                  onClick={() => sourceSelection && onRepinMaterialPassage?.(link.id, material.id, sourceSelection.start, sourceSelection.end)}
                >Reattach source</button>
              ) : null}
              <button type="button" aria-label={`Unlink source “${link.material.quote}” in ${label} from manuscript “${link.manuscript.quote}”, link ${index + 1}`} onClick={() => {
                pendingPassageFocusRef.current = passageLinks[index + 1]?.id ?? passageLinks[index - 1]?.id ?? null
                onUnlinkPassage?.(link.id)
              }}>Unlink passage</button>
            </li>
          ))}
        </ul>
      ) : null}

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
  passageLinks = [],
  passageTarget = null,
  onCancelPassageTarget,
  onLinkPassage,
  onJumpPassage,
  onUnlinkPassage,
  onRepinMaterialPassage,
  sourceJumpLinkId = null,
  onSourceJumpHandled,
}: MaterialsTabProps) {
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const returnFocusAfterCancelRef = useRef(false)
  useEffect(() => {
    if (!passageTarget && returnFocusAfterCancelRef.current) {
      returnFocusAfterCancelRef.current = false
      addButtonRef.current?.focus()
    }
  }, [passageTarget])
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
      {passageTarget ? (
        <div className="ed-material-passage-target">
          <p dir="auto">Manuscript: “{passageTarget.quote}”</p>
          <p>Select words in one Material’s Notes, then use that Material’s link action.</p>
          <button type="button" onClick={() => {
            returnFocusAfterCancelRef.current = true
            onCancelPassageTarget?.()
          }}>Cancel</button>
        </div>
      ) : null}
      {materials.length === 0 ? (
        <p className="ed-materials-empty">
          No materials yet. Keep research, sources, and quotes here, alongside this draft.
        </p>
      ) : (
        <ul className="ed-materials-list">
          {materials.map((m, index) => (
            <MaterialCard
              key={m.id}
              material={m}
              materialOrdinal={index + 1}
              onEdit={onEdit}
              onRemove={onRemove}
              linked={byMaterial.get(m.id) ?? []}
              onJump={onJump}
              onUnlink={onUnlink}
              passageLinks={passageLinks.filter((link) => link.material.materialId === m.id)}
              passageTarget={passageTarget}
              onLinkPassage={onLinkPassage}
              onJumpPassage={onJumpPassage}
              onUnlinkPassage={onUnlinkPassage}
              onRepinMaterialPassage={onRepinMaterialPassage}
              sourceJumpLinkId={sourceJumpLinkId}
              onSourceJumpHandled={onSourceJumpHandled}
            />
          ))}
        </ul>
      )}
      <button ref={addButtonRef} type="button" className="ed-materials-add" onClick={onAdd}>
        Add material
      </button>
    </div>
  )
}
