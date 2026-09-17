/**
 * The host's in-page authority (T1-3a; ADR 0235) — a version counter and a document, for
 * one epoch. Nothing else runs this: "the host's own tab is the central authority... The
 * relay only forwards" (ADR 0235's own ruling). This class is the whole of that authority,
 * kept deliberately free of `EditorView`/React so it can be proved with plain documents —
 * `session.ts` is the only caller, and it is the one place that also keeps the host's own
 * live view in step with what this class accepts.
 *
 * FAILS CLOSED, the same discipline `@katib/core/liveSession`'s frame parsers keep: a steps
 * frame is accepted only when its `version` matches exactly, every step in it decodes
 * against the document's own schema, and every one of them applies to THIS object's own
 * copy of the document without throwing. Anything else — a stale version (another peer's
 * steps landed first), a step whose target no longer exists, a batch a hostile or
 * corrupted sender crafted — is refused outright and `receive` returns `null`. The caller
 * answers a refusal with a fresh `docFrame()`, never a partial or best-effort apply.
 *
 * NO IMPORT OF THE CANVAS SCHEMA. `apps/studio/eslint.config.js`'s FSD layer guard (ADR
 * 0002/0013) refuses `features/` importing `pages/` — `canvasSchema` lives at
 * `pages/editor/canvas/schema.ts` — and that boundary is real, enforced, and correctly
 * describes this engine's own shape: it need not know the studio's schema at all. Every
 * `PMNode` already carries its own schema on `.type.schema` (confirmed against
 * `prosemirror-model`'s own `.d.ts`), so this class reads the schema OFF the document
 * `session.ts` hands it — the host's live view's own `doc`, in production — the same
 * dependency-inversion this package's own `liveSession.ts` header names as the deliberate
 * alternative to a second, hand-rolled seam.
 */
import type { Node as PMNode } from 'prosemirror-model'
import { Step } from 'prosemirror-transform'
import type { ConfirmedFrame, DocFrame, StepsFrame } from './protocol'

export class CoWritingAuthority {
  private doc: PMNode
  private version = 0

  constructor(doc: PMNode, readonly epoch: number) {
    this.doc = doc
  }

  /** The version this authority has confirmed up to. */
  currentVersion(): number {
    return this.version
  }

  /** The document this authority currently holds — read-only; never mutated in place. */
  currentDoc(): PMNode {
    return this.doc
  }

  /** The `doc` frame a joiner (or a peer recovering from a failed apply) needs. */
  docFrame(to?: string): DocFrame {
    return {
      t: 'doc',
      epoch: this.epoch,
      version: this.version,
      doc: this.doc.toJSON(),
      ...(to ? { to } : {}),
    }
  }

  /**
   * Accept one client's submitted steps, or refuse them outright. On success the version
   * and the held document both advance, and the `confirmed` frame to broadcast is
   * returned — its `version` is the version BEFORE these steps, exactly as `session.ts`'s
   * own callers (a remote guest's frame, or the host's own local typing routed through the
   * same path) need to rebase against.
   */
  receive(frame: StepsFrame): ConfirmedFrame | null {
    if (frame.epoch !== this.epoch) return null
    if (frame.version !== this.version) return null
    if (frame.steps.length === 0) return null

    const schema = this.doc.type.schema
    let steps: Step[]
    try {
      steps = frame.steps.map((json) => Step.fromJSON(schema, json))
    } catch {
      return null
    }

    // `Step.apply` is documented to return a failed `StepResult`, but is not in fact total
    // in practice — verified directly here (not assumed from the spike report's own
    // finding about `receiveTransaction`): a `ReplaceStep` targeting a position outside
    // the document throws a plain `RangeError` instead of returning one. Caught the same
    // way the JSON decode above is, so a hostile or corrupted step can never crash the
    // caller — it is refused exactly like any other kind of bad step.
    let doc = this.doc
    try {
      for (const step of steps) {
        const result = step.apply(doc)
        if (result.failed || !result.doc) return null
        doc = result.doc
      }
    } catch {
      return null
    }

    const versionBefore = this.version
    this.doc = doc
    this.version += steps.length
    return {
      t: 'confirmed',
      epoch: this.epoch,
      version: versionBefore,
      steps: frame.steps,
      clientIDs: steps.map(() => frame.clientID),
    }
  }
}
