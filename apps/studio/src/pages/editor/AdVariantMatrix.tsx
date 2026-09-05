/**
 * Precedent: Google RSA's asset fields with preview beside them, transcribed from
 * research/ad-variant-matrix-platforms.md. Navigator supplies the ad-record list;
 * native fields reuse Packaging's editor controls. ADR 0200.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import {
  adAssets, addAdAsset, adIssues, adPreviewAssignment, countGraphemes, setAdPin,
  type AdField, type AdProfile, type Section, type Match,
} from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import './ad-matrix.css'

interface Props {
  profile: AdProfile
  scrollRef: RefObject<HTMLDivElement | null>
  registerSection: (id: string, el: HTMLElement | null) => void
  registerTitleFocus: (focus: (() => void) | null) => void
  onSelectSection: (id: string) => void
  onRemove: (section: Section, index: number) => void
  banner?: ReactNode
  findBar?: ReactNode
  match?: Match | null
}

export function AdVariantMatrix({ profile, scrollRef, registerSection, registerTitleFocus, onSelectSection, onRemove, banner, findBar, match }: Props) {
  const { activeDocument: doc, editSection, renameActive, applyProseOperation } = useStudio()
  const titleRef = useRef<HTMLInputElement>(null)
  const pendingRole = useRef<string | null>(null)
  useEffect(() => {
    if (!pendingRole.current || !doc) return
    const asset = adAssets(doc, pendingRole.current).at(-1)
    pendingRole.current = null
    const input = [...(scrollRef.current?.querySelectorAll('textarea') ?? [])].find((item) => item.id === `ad-asset-${asset?.id}`)
    input?.focus()
  }, [doc, scrollRef])
  useEffect(() => {
    if (!match) return
    const input = [...(scrollRef.current?.querySelectorAll('textarea') ?? [])].find((item) => item.id === `ad-asset-${match.sectionId}`)
    input?.scrollIntoView({ block: 'nearest' })
    if (match.field === 'body') input?.setSelectionRange(match.start, match.end)
  }, [match, scrollRef])
  const [previewIndex, setPreviewIndex] = useState(0)
  useEffect(() => {
    registerTitleFocus(() => { titleRef.current?.focus(); titleRef.current?.select() })
    return () => registerTitleFocus(null)
  }, [registerTitleFocus])
  if (!doc) return null
  const issues = adIssues(doc, profile)
  const headlines = adPreviewAssignment(adAssets(doc, 'ad-headline'), 3, previewIndex)
  const descriptions = adPreviewAssignment(adAssets(doc, 'ad-description'), 2, previewIndex)
  const url = adAssets(doc, 'ad-url')[0]?.body ?? ''
  const unknown = doc.sections.filter((row) => !profile.fields.some((field) => field.role === row.role))
  const row = (section: Section, field: AdField, index: number) => (
    <AssetRow key={section.id} section={section} field={field} number={index + 1}
      registerSection={registerSection} onSelect={onSelectSection}
      onEdit={(body) => editSection(section.id, { body })}
      onPin={(pin) => applyProseOperation((current) => setAdPin(current, profile, section.id, pin))}
      onRemove={() => onRemove(section, doc.sections.findIndex((item) => item.id === section.id))} />
  )
  return (
    <main className="ad-matrix" aria-label="Ad assets" ref={scrollRef}>
      {banner}{findBar}
      <header className="ad-matrix__header">
        <h1 className="w-view-title">{profile.platform}</h1>
        <input ref={titleRef} aria-label="Document title" className="ed-input ad-matrix__title" dir="auto"
          value={doc.title} onChange={(event) => renameActive(event.target.value)} />
        <p className="w-note">{profile.countingNote}</p>
        <a className="w-meta" href={profile.sourceUrl} target="_blank" rel="noreferrer">Platform reference · checked {profile.verifiedOn}</a>
      </header>
      <div className="ad-matrix__columns">
        <div className="ad-matrix__fields">
          {profile.fields.map((field) => {
            const assets = adAssets(doc, field.role)
            return <section key={field.role} aria-labelledby={`ad-group-${field.role}`} className="ad-matrix__group">
              <div className="ad-matrix__group-heading">
                <h2 className="w-view-title" id={`ad-group-${field.role}`}>{field.label}</h2>
                <span className="w-meta">{assets.filter((item) => item.body.trim()).length} written{field.max === undefined ? '' : ` / ${field.max} maximum`}</span>
              </div>
              {field.hint && <p className="w-note">{field.hint}</p>}
              {assets.map((section, index) => row(section, field, index))}
              <button type="button" className="ed-control" disabled={field.max !== undefined && assets.length >= field.max}
                onClick={() => { pendingRole.current = field.role; applyProseOperation((current) => addAdAsset(current, field)) }}>Add {field.label.toLowerCase()}</button>
            </section>
          })}
          {unknown.length > 0 && <section aria-label="Additional copy" className="ad-matrix__group">
            <h2 className="w-view-title">Additional copy</h2>
            {unknown.map((section, index) => row(section, { role: section.role ?? '', label: section.title || 'Additional copy' }, index))}
          </section>}
        </div>
        <aside className="ad-matrix__preview" aria-label="Ad preview and checks">
          {profile.preview === 'search' && <section aria-labelledby="ad-preview-heading">
            <h2 className="w-view-title" id="ad-preview-heading">Search ad preview</h2>
            <p className="w-note">Illustrative combination. The platform may reorder, omit or shorten assets.</p>
            <div className="ad-matrix__search-frame" dir="auto">
              <p className="w-meta">Sponsored</p>
              <p className="w-meta" dir="auto">{url || 'Final URL'}</p>
              <p className="w-meta" dir="auto">{['ad-path-1', 'ad-path-2'].map((role) => adAssets(doc, role)[0]?.body).filter(Boolean).join(' / ')}</p>
              <p className="w-view-title" dir="auto">{headlines?.map((asset) => asset.body).join(' | ') || 'Write three headlines with compatible pins.'}</p>
              <p className="w-note" dir="auto">{descriptions?.map((asset) => asset.body).join(' ') || 'Write two descriptions with compatible pins.'}</p>
            </div>
            <button type="button" className="ed-control" disabled={!headlines || !descriptions} onClick={() => setPreviewIndex((current) => current + 1)}>Another combination</button>
          </section>}
          <section aria-labelledby="ad-checks-heading">
            <h2 className="w-view-title" id="ad-checks-heading">Copy checks</h2>
            {issues.length ? <ul className="ad-matrix__issues">{issues.map((issue, index) => <li key={index} className="w-note">{issue.message}</li>)}</ul>
              : <p className="w-note">No local issues found. Confirm platform requirements before entry.</p>}
          </section>
        </aside>
      </div>
    </main>
  )
}

function AssetRow({ section, field, number, registerSection, onSelect, onEdit, onPin, onRemove }: {
  section: Section; field: AdField; number: number
  registerSection: Props['registerSection']; onSelect: Props['onSelectSection']
  onEdit: (body: string) => void; onPin: (pin: number | null) => void; onRemove: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    registerSection(section.id, ref.current)
    return () => registerSection(section.id, null)
  }, [registerSection, section.id])
  const id = `ad-asset-${section.id}`
  const label = `${section.title || field.label} ${number}`
  return <div className="ad-matrix__asset" ref={ref} data-section-id={section.id}>
    <label htmlFor={id} className="w-meta">{label}</label>
    <textarea id={id} className="ed-input ed-input--well ad-matrix__input" dir="auto" rows={field.kind === 'url' || field.kind === 'path' ? 1 : 2}
      value={section.body} onChange={(event) => onEdit(event.target.value)} onFocus={() => onSelect(section.id)} aria-describedby={`${id}-count`} />
    <div className="ad-matrix__asset-actions">
      <span id={`${id}-count`} className="w-meta">Local characters: {countGraphemes(section.body)}{field.textLimit === undefined ? '' : ` / ${field.textLimit}`}</span>
      {field.pinPositions && <label className="w-meta">Pin
        <select className="ed-input" aria-label={`${label} pin`} value={section.adPin ?? ''} onChange={(event) => onPin(event.target.value ? Number(event.target.value) : null)}>
          <option value="">Unpinned</option>
          {field.pinPositions.map((position) => <option key={position} value={position}>Position {position}</option>)}
        </select>
      </label>}
      <button type="button" className="ed-control" aria-label={`Remove ${label}`} onClick={onRemove}>Remove</button>
    </div>
  </div>
}
