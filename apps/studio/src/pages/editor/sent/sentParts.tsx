/** WHAT A PAGE THAT IS SENT TO SOMEBODY ADDS (ADR 0259 point 11), an email or a phone message, in any type of
 *  project: how its reader first meets it, beside the page; its day, hour and names; what stands for the
 *  fields in it; and what a message is charged as. They join the type's own parts by the Format's `sentAs`. */
import { Suspense, lazy } from 'react'
import { previewFrameFor } from '@katib/packs'
import type { TypeParts, TypeRowProps } from '../typeParts'
import { messageOnPage } from './page'

const SENT = 'sent'
const SentPane = lazy(() => import('./SentPane').then((m) => ({ default: m.SentPane })))
const facts = () => import('./SentFacts')
const SentRows = lazy(() => facts().then((m) => ({ default: m.SentRows })))
const FieldsCard = lazy(() => facts().then((m) => ({ default: m.FieldsCard })))
const ChargedRows = lazy(() => facts().then((m) => ({ default: m.ChargedRows })))

const Rows = (props: TypeRowProps) =>
  props.format.sentAs ? (
    <Suspense fallback={null}>
      <SentRows {...props} />
    </Suspense>
  ) : null
const Fields = (props: TypeRowProps) =>
  props.format.sentAs ? (
    <Suspense fallback={null}>
      <FieldsCard {...props} />
    </Suspense>
  ) : null
const Charged = ({ section, ...props }: TypeRowProps) =>
  section && props.format.sentAs === 'sms' ? (
    <Suspense fallback={null}>
      <ChargedRows {...props} section={section} />
    </Suspense>
  ) : null

/** The type's parts, or none, and with them those of a page that is sent. */
export function withSent(parts: TypeParts | undefined): TypeParts {
  const pane = parts?.pane
  return {
    ...parts,
    rows: [...(parts?.rows ?? []), { at: 'section-end', Row: Charged }, { at: 'card', Row: Fields }, { at: 'document', Row: Rows }],
    pane: {
      rows: (acts, format, studio) => [
        ...(pane?.rows(acts, format, studio) ?? []),
        ...(format?.sentAs ? [{ kind: 'action', id: `type.pane.${SENT}`, label: previewFrameFor(format)!.label, checked: acts.pane === SENT, run: () => acts.showPane(SENT) } as const] : []),
      ],
      has: (id, format, studio) => (id === SENT ? format?.sentAs !== undefined : pane?.has(id, format, studio) === true),
      standing: (format) => (format?.sentAs ? SENT : (pane?.standing?.(format) ?? null)),
      // A message is typed against its phone; an inbox is looked at.
      waits: (format) => format?.sentAs === 'email',
      Pane: (props) => (props.shown === SENT || !pane ? <SentPane {...props} /> : <pane.Pane {...props} />),
    },
    page: (read) => messageOnPage(read) ?? parts?.page?.(read) ?? null,
    readout: (document, format, tempo) => {
      if (format.sentAs !== 'sms') return parts?.readout?.(document, format, tempo) ?? null
      const { length } = document.sections
      return `${length} ${length === 1 ? 'wording' : 'wordings'}`
    },
  }
}
