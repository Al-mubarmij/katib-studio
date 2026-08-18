import { useMemo } from 'react'
import {
  countWords,
  hasOrphanTranscriptLanguage,
  setTranscriptField,
  transcriptsOf,
  type StudioDocument,
  type Transcripts,
} from '@katib/core'
import { Bidi } from '@katib/ui'
import { HelpLink } from '@/shared/helpLink'
import { downloadFile } from '@/shared/download'
import './transcripts.css'

/**
 * THE TRANSCRIPTS NODE (`FR-U267`, ADR 0036 §3) — what was actually said, and the same
 * piece in another language.
 *
 * Two plain texts, pasted by hand, each clearly NOT the script. R5's evidence decides
 * every line of this view: Descript keeps "the script you wrote" and "the transcript of
 * what was actually said" as two texts with an explicit human step between them and
 * offers REPLACE rather than merge; Netflix tracks a translation as its own file against
 * a shared timeline, never as edits to the source.
 *
 * SO THERE ARE THREE THINGS THIS VIEW DOES NOT DO, and they are the point of it:
 *  · it does not transcribe. Nothing records, uploads or listens. The text arrives by
 *    paste, which is also the only way research arrives (ADR 0031's own rule).
 *  · it does not merge. There is no "apply to the script", no diff against the
 *    manuscript, and no reconciliation step. That is a person's job.
 *  · it does not translate, or check a translation. The roadmap's translation lane is
 *    its own later phase and this is not a down payment on it.
 *
 * Both are excluded from the word count, both clocks, the captions, the autocue and the
 * prompter — by CONSTRUCTION, because they are not `Section.body`, which is the same
 * structural exclusion Materials have had since Phase 1. The counts printed below are
 * this view's own, about these texts, and they are never added to the script's.
 *
 * The record is DOCUMENT-owned, which is ADR 0024's decision applied a fifth time rather
 * than re-taken: the writer types into these fields, so ⌘Z in one must undo THAT.
 */
interface TranscriptViewProps {
  document: StudioDocument
  onEdit: (updater: (current: Transcripts) => Transcripts, coalesceKey?: string) => void
}

export function TranscriptView({ document: doc, onEdit }: TranscriptViewProps) {
  const record = useMemo(() => transcriptsOf(doc), [doc])
  const recorded = record.recorded ?? ''
  const translated = record.translated ?? ''
  const language = record.translatedLanguage ?? ''

  return (
    <div className="tr-view">
      <header className="tr-head">
        <h2 className="w-page-title tr-head__title">Transcripts</h2>
        <p className="w-meta tr-head__meta">
          For <Bidi>{doc.title || 'Untitled'}</Bidi> <HelpLink topic="transcripts" />
        </p>
        <p className="w-note tr-head__blurb">
          What was actually said on the day, and the same piece in another language. Both
          are yours to paste in — the studio records nothing, transcribes nothing and
          translates nothing. Neither is the script: nothing here is counted in the
          script’s words or its running time, nothing here is merged back into the
          writing, and no ordinary export includes them.
        </p>
      </header>

      <section className="tr-panel" aria-labelledby="tr-recorded-label">
        <h3 className="w-view-title tr-panel__title" id="tr-recorded-label">
          <label htmlFor="tr-recorded">As-recorded transcript</label>
        </h3>
        <p className="w-note tr-panel__help">
          What was said, word for word, once it was recorded. Keep it apart from the
          script on purpose: comparing the two is how you find out what the read actually
          changed, and the studio will not do that comparison for you.
        </p>
        <textarea
          id="tr-recorded"
          className="ed-input ed-input--well tr-text"
          dir="auto"
          rows={12}
          value={recorded}
          placeholder="Paste what was said…"
          onChange={(event) =>
            onEdit(
              (current) => setTranscriptField(current, 'recorded', event.target.value),
              'transcripts:recorded',
            )
          }
        />
        <p className="w-meta tr-count">
          {recorded.trim() === ''
            ? 'Nothing pasted yet.'
            : `${countWords(recorded).toLocaleString()} words — not counted in the script.`}
        </p>
        <button
          type="button"
          className="ed-control"
          disabled={recorded.trim() === ''}
          onClick={() => downloadFile({
              filename: `${slug(doc.title)}-as-recorded.txt`,
              mime: 'text/plain',
              content: recorded,
            })}
        >
          Download as text
        </button>
      </section>

      <section className="tr-panel" aria-labelledby="tr-translated-label">
        <h3 className="w-view-title tr-panel__title" id="tr-translated-label">
          <label htmlFor="tr-translated">Translated transcript</label>
        </h3>
        <p className="w-note tr-panel__help">
          The same piece in another language, as somebody else gave it to you. The studio
          did not produce it and has not checked it.
        </p>
        <p className="tr-language">
          <label className="w-label" htmlFor="tr-language">
            What language is it in?
          </label>
          <input
            id="tr-language"
            className="ed-input ed-input--well tr-language__input"
            dir="auto"
            value={language}
            placeholder="In your own words — Arabic, français, …"
            onChange={(event) =>
              onEdit(
                (current) => setTranscriptField(current, 'translatedLanguage', event.target.value),
                'transcripts:language',
              )
            }
          />
        </p>
        <textarea
          id="tr-translated"
          className="ed-input ed-input--well tr-text"
          dir="auto"
          rows={12}
          value={translated}
          placeholder="Paste the translation…"
          onChange={(event) =>
            onEdit(
              (current) => setTranscriptField(current, 'translated', event.target.value),
              'transcripts:translated',
            )
          }
        />
        <p className="w-meta tr-count">
          {translated.trim() === ''
            ? 'Nothing pasted yet.'
            : `${countWords(translated).toLocaleString()} words — not counted in the script.`}
        </p>
        {/* A plain FACT, never a warning and never a fix: the writer named a language and
            there is nothing in it yet. It states what is so and stops (ADR 0004). */}
        {hasOrphanTranscriptLanguage(record) && (
          <p className="w-note tr-note">
            You have named a language but not pasted a translation yet.
          </p>
        )}
        <button
          type="button"
          className="ed-control"
          disabled={translated.trim() === ''}
          onClick={() => downloadFile({
              filename: `${slug(doc.title)}-translated.txt`,
              mime: 'text/plain',
              content: translated,
            })}
        >
          Download as text
        </button>
      </section>

      <p className="w-note tr-foot">
        Both of these can travel in <strong>File ▸ Hand off</strong>, in their own
        <code> 05-transcripts/</code> folder. Like the brief, the research and your
        comments they are <strong>off by default</strong> — they are your record, not the
        work you are handing over.
      </p>
    </div>
  )
}

/** The same ASCII stem every download in the studio uses. */
function slug(title: string): string {
  return (
    title
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'untitled'
  )
}
