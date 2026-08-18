import { useCallback, useMemo, useState } from 'react'
import {
  assembleProductionPacket,
  buildPublishRegistry,
  publishArchive,
  publishPreflight,
  publishArchiveFilename,
  publishEntryFilename,
  publishFolderName,
  publishFileContent,
  publishItemHasContent,
  selectedPublishItems,
  type ChapterClock,
  type Format,
  type PublishContext,
  type PublishRecipe,
  type StudioDocument,
} from '@katib/core'
import { type BriefProfile, type DeliverablesProfile } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { HelpLink } from '@/shared/helpLink'
import { downloadBytes } from '@/shared/download'
import { sha256 } from '@/shared/sha256'
import { exportLabelsFor } from '../deliverables/exportLabels'

/**
 * FILE ▸ HAND OFF (ADR 0027) — the project's OUT nodes as one folder to hand over.
 *
 * The writer-facing word is "Hand off", chosen by the owner over the ledger's "Publish"
 * (2026-08-16). "Publish" everywhere else the writer has worked means put it on the
 * web; InDesign's "Package" would collide with this studio's own Packaging node; and
 * Scrivener's "Compile" promises one merged file where this makes a folder. "Hand off"
 * is already this product's word for the act — the Deliverables node says "Hand to my
 * editor". Only the label changed; every id, filename and module name in this feature
 * still says `publish`, the same label-only rename ADR 0023 made for the Video script
 * Format.
 *
 * A VIEW, not a dialog. Every packaging tool that ships this operation — Premiere's
 * Project Manager, Resolve's Media Management, Scrivener's Compile — puts the
 * include/exclude choice as plain checkboxes inside the one packaging surface, with
 * the consequence shown beside them (Premiere shows the size, and so does this). None
 * of them makes it a mode or a hidden policy, and neither does this: it fills the
 * middle like every other project node, the manuscript stays mounted behind it, and
 * nothing is written until the button is pressed.
 *
 * WHAT IT PROMISES. The writer's own working material — the brief, the research, the
 * comments — is OFF. Not hidden, not silently dropped: listed, named, and off, so the
 * writer can see what is being held back and can send it if they mean to. That is the
 * one promise this feature exists to keep, and it is enforced in core, not here: the
 * default selection is the recipe's `out` items and nothing else.
 *
 * It builds nothing itself. The recipe is pack DATA, the serializers are core's, and
 * the assembly, the safe filenames and the SHA-256 manifest are ADR 0021's packet
 * engine, unchanged. This file gathers a choice and reports what happened.
 */

export interface PublishViewProps {
  document: StudioDocument
  format: Format
  project: { id: string; title: string } | null
  recipe: PublishRecipe
  deliverablesProfile: DeliverablesProfile
  briefProfile: BriefProfile | null
  chapterClock: ChapterClock
  /** True when the document has unsaved edits, so the view can say what it will use. */
  dirty: boolean
  /** Injected only so a test can publish without a clock. */
  now?: () => string
}

type Outcome =
  | { kind: 'idle' }
  | { kind: 'working' }
  | { kind: 'done'; filename: string; paths: readonly string[] }
  | { kind: 'refused'; reasons: readonly string[] }

/** How big the folder will be, in the units a person thinks in. */
function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function PublishView(props: PublishViewProps) {
  const { document: doc, format, project, recipe, deliverablesProfile, briefProfile } = props
  const projectTitle = project?.title ?? doc.title

  const context = useMemo<PublishContext>(
    () => ({
      document: doc,
      labels: exportLabelsFor(deliverablesProfile),
      chapterClock: props.chapterClock,
      briefFields: briefProfile?.fields.map((field) => ({ id: field.id, label: field.label })) ?? [],
      format,
    }),
    [doc, deliverablesProfile, briefProfile, props.chapterClock, format],
  )

  // Which items are OFFERED — declared by the recipe and with something actually in
  // them. An item with nothing written into it is shown, greyed, saying so; hiding it
  // would make the folder's shape look different from one project to the next for no
  // reason the writer could see.
  const availability = useMemo(
    () =>
      new Map(recipe.items.map((item) => [item.id, publishItemHasContent(item, context)] as const)),
    [recipe, context],
  )

  const [selection, setSelection] = useState<ReadonlySet<string>>(
    () => new Set(recipe.items.filter((item) => item.nature === 'out').map((item) => item.id)),
  )
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'idle' })

  const toggle = useCallback((id: string) => {
    setSelection((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setOutcome({ kind: 'idle' })
  }, [])

  const chosen = useMemo(
    () => selectedPublishItems({ recipe, context, selection }),
    [recipe, context, selection],
  )

  /**
   * `FR-U059` — THE REPORT YOU READ BEFORE YOU HAND OFF (ADR 0036 §5).
   *
   * ADR 0027 shipped the engine's fail-closed REFUSAL: when a packet cannot be
   * assembled, nothing is written and the reason is stated. The register has said since
   * Phase 5, in these words, that a refusal after the fact is not a report before it.
   * This is the report — and it runs the packet engine's OWN preflight, over the same
   * registry the button would build from the same selection, which is what makes it and
   * the refusal the same verdict rather than two opinions.
   *
   * It never gates the button. A writer may hand off with findings showing.
   */
  const preflight = useMemo(
    () => publishPreflight({ recipe, context, selection, document: doc, format }),
    [recipe, context, selection, doc, format],
  )

  // The size, as Premiere's Project Manager shows it beside its own checkboxes: what
  // ticking this costs, before you commit to it. Serialized text only — the archive
  // stores rather than compresses, so this is honest within a few hundred bytes of
  // headers rather than a guess at a compression ratio.
  const estimatedBytes = useMemo(() => {
    const encoder = new TextEncoder()
    let total = 0
    for (const item of chosen) {
      for (const file of item.files) {
        total += encoder.encode(publishFileContent(file.artifactId, context)).length
      }
    }
    return total
  }, [chosen, context])

  const archiveName = publishArchiveFilename(projectTitle)
  const rootFolder = publishFolderName(projectTitle)

  const run = useCallback(async () => {
    setOutcome({ kind: 'working' })
    const generatedAt = (props.now ?? (() => new Date().toISOString()))()
    const options = { recipe, context, selection }
    const items = selectedPublishItems(options)
    const assembly = await assembleProductionPacket({
      document: doc,
      format,
      definitionId: recipe.id,
      registry: buildPublishRegistry(options),
      generatedAt,
      sha256,
    })
    if (!assembly.ok || !assembly.packet) {
      // Fail-closed, and say what stopped it in the engine's own words. This is NOT
      // the export preflight report (`FR-U059`) — that is a report you read BEFORE
      // exporting, and it is still sequenced. This is the refusal itself, named.
      setOutcome({
        kind: 'refused',
        reasons: assembly.issues
          .filter((issue) => issue.severity === 'error')
          .map((issue) => issue.message),
      })
      return
    }
    const archive = await publishArchive({
      packet: assembly.packet,
      recipe,
      items,
      projectTitle,
      documentTitle: doc.title,
      generatedAt,
      sha256,
    })
    downloadBytes(archive)
    setOutcome({ kind: 'done', filename: archive.filename, paths: archive.paths })
  }, [recipe, context, selection, doc, format, projectTitle, props.now])

  return (
    <div className="pb-view">
      <header className="pb-head">
        <h2 className="w-page-title pb-head__title">Hand off</h2>
        <p className="w-meta pb-head__meta">
          <Bidi>{projectTitle}</Bidi> — from the document <Bidi>{doc.title || 'Untitled'}</Bidi>
        </p>
        <p className="w-note pb-head__blurb">
          Makes one <code>.zip</code> folder of the finished work to hand to somebody
          else. Nothing is uploaded anywhere. <HelpLink topic="handoff" />
        </p>
        {props.dirty ? (
          <p className="w-note pb-head__note">
            This document has edits you have not saved. The folder is made from what is on
            screen now, so those edits are in it.
          </p>
        ) : null}
      </header>

      {/* Facts, in plain sentences, and never a score: no count out of ten, no
          percentage, no traffic light and no "ready to hand off" badge (ADR 0004;
          ADR 0024 refused the same shape for titles). The head says either that nothing
          would stop it or how many things would, in words. */}
      <section className="pb-preflight" aria-labelledby="pb-preflight-title">
        <h3 className="w-view-title pb-preflight__title" id="pb-preflight-title">
          Before you hand off
        </h3>
        {preflight.findings.length === 0 ? (
          <p className="w-note pb-preflight__clear">
            Nothing here would stop the folder being written.
          </p>
        ) : (
          <>
            <p className="w-note pb-preflight__lead">
              {preflight.wouldRefuse
                ? 'Something here would stop the folder being written.'
                : 'The folder can be written. These are worth knowing first.'}
            </p>
            <ul className="pb-findings">
              {preflight.findings.map((finding) => (
                <li className="pb-finding" key={finding.id} data-kind={finding.kind}>
                  <span className="w-value pb-finding__text">{finding.message}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="pb-list" aria-labelledby="pb-list-title">
        <h3 className="w-view-title pb-list__title" id="pb-list-title">
          What goes in
        </h3>
        {recipe.folders.map((folder) => {
          const items = recipe.items.filter((item) => item.folder === folder.name)
          if (items.length === 0) return null
          return (
            <div className="pb-folder" key={folder.name}>
              <h4 className="w-row-title pb-folder__name">
                <code>{folder.name}/</code>
              </h4>
              <p className="w-note pb-folder__label">{folder.label}</p>
              <ul className="pb-items">
                {items.map((item) => {
                  const available = availability.get(item.id) === true
                  const id = `pb-item-${item.id}`
                  return (
                    <li className="pb-item" key={item.id}>
                      <input
                        id={id}
                        className="pb-item__check"
                        type="checkbox"
                        checked={available && selection.has(item.id)}
                        disabled={!available}
                        aria-describedby={`${id}-note`}
                        onChange={() => toggle(item.id)}
                      />
                      <div className="pb-item__body">
                        <label className="w-value pb-item__label" htmlFor={id}>
                          {item.label}
                          {item.nature === 'internal' ? (
                            <span className="w-meta pb-item__tag">yours — off unless you say so</span>
                          ) : null}
                        </label>
                        <p className="w-note pb-item__note" id={`${id}-note`}>
                          {available ? item.note : 'Nothing in this yet.'}
                        </p>
                        {/* The names as they will really be, project slug and all
                            (ADR 0030) — a list that showed the recipe's bare leaf names
                            would not match the archive the writer then opens. */}
                        <p className="w-meta pb-item__files">
                          {item.files
                            .map((file) => publishEntryFilename(rootFolder, file.filename))
                            .join(' · ')}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}

        <div className="pb-folder pb-folder--never">
          <h4 className="w-row-title pb-folder__name">Never in the folder</h4>
          <ul className="w-note pb-never">
            {recipe.neverIncluded.map((entry) => (
              <li key={entry.label}>
                <strong>{entry.label}</strong> — {entry.reason}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-run" aria-labelledby="pb-run-title">
        <h3 className="w-view-title pb-run__title" id="pb-run-title">
          Make the folder
        </h3>
        <p className="w-value pb-run__facts">
          {chosen.length} {chosen.length === 1 ? 'item' : 'items'} · about{' '}
          {humanSize(estimatedBytes)} · <code>{rootFolder}/</code> inside{' '}
          <Bidi>{archiveName}</Bidi>
        </p>
        <p className="w-note pb-run__note">
          Every file inside starts with the project's name, so it still says where it came
          from once somebody forwards it on its own. The names are plain ASCII so every
          unzipping tool agrees about them; your own words — Arabic included — are in the
          files and in the name of the zip itself.
        </p>
        <button
          type="button"
          className="ed-control ed-control--accent pb-run__go"
          disabled={chosen.length === 0 || outcome.kind === 'working'}
          onClick={() => {
            void run()
          }}
        >
          {outcome.kind === 'working' ? 'Making it…' : 'Make the folder'}
        </button>

        <div className="pb-outcome" role="status" aria-live="polite">
          {outcome.kind === 'done' ? (
            <>
              <p className="w-value pb-outcome__line">
                Saved <Bidi>{outcome.filename}</Bidi> — {outcome.paths.length} files.
              </p>
              <ul className="w-meta pb-outcome__paths">
                {outcome.paths.map((path) => (
                  <li key={path}>
                    <code>{path}</code>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {outcome.kind === 'refused' ? (
            <>
              <p className="w-value pb-outcome__line pb-outcome__line--refused">
                Nothing was written. The folder is made in one piece or not at all:
              </p>
              <ul className="w-meta pb-outcome__paths">
                {outcome.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </section>
    </div>
  )
}
