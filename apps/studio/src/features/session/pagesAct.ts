/**
 * ONE ACT ON SEVERAL PAGES OF A PROJECT (ADR 0258 point 13): words replaced wherever they stand, or posts
 * put on hold, in the page that is open, in the others and in the Brief.
 *
 * THE OPEN PAGE changes as it does for any act of the studio, and waits for Save where the project
 * waits for Save. THE OTHERS are saved one after another, each with a version of what it was before its
 * words change and one of what it is after, as Rename in every document leaves one (ADR 0225). A page
 * left open with words of its own takes the change into them.
 *
 * ONE UNDO TAKES ALL OF IT BACK, and Redo makes it again. The act is one step of the open page's Undo,
 * and the step carries what it did elsewhere (`EditSnapshot.also`). When another page has been opened
 * since, whoever asked for the act takes it back by what it was given (`PagesActed.undo`).
 *
 * WHAT SOMEBODY ELSE WROTE SINCE STAYS. Each change is made on the page as it is at that moment, and a
 * place whose words changed is left as it is and counted (`changePage`).
 *
 * IN A SHARED PROJECT IT GOES AT ONCE, whole. Typing waits up to ten seconds for its batch (ADR 0249).
 *
 * It loads with the first such act, not at the start (ADR 0129).
 */
import { type Brief, type StudioDocument } from '@katib/core'
import { BRIEF, changePage, undone, type PageChange } from '@katib/core/projectPlaces'

export interface PagesActed {
  /** The places left because their words had changed, by page. */
  missed: ReadonlyMap<string, number>
  /** The pages that could not be saved. */
  failed: readonly string[]
  /** What was done, page by page. */
  done: readonly PageChange[]
  /** Takes it back from anywhere, or makes it again; false where that is already so. */
  travel: (back: boolean) => boolean
}

type Change<T> = (held: T) => T

/** The studio, as the act needs it. */
export interface Door {
  openId: () => string | undefined
  /** The `also` of the step that Undo, or Redo, goes to next. */
  next: (back: boolean) => ((back: boolean) => void) | undefined
  travel: (back: boolean) => void
  open: (change: Change<StudioDocument>, also?: (back: boolean) => void) => void
  closed: (id: string, change: Change<StudioDocument>) => Promise<boolean>
  brief: (change: Change<Brief>) => void
  leftOpen: (id: string) => boolean
  read: (id: string) => Promise<StudioDocument | undefined>
  versions: (id: string) => readonly { snapshot: StudioDocument }[]
  keep: (doc: StudioDocument) => void
  /** Sends what a shared project holds back for its next batch. */
  send: () => unknown
}

/** `turned` is told when the act is taken back and when it is made again, by whichever way. */
export async function actOnPages(changes: readonly PageChange[], door: Door, turned?: (stands: boolean) => void): Promise<PagesActed> {
  const missed = new Map<string, number>()
  const failed: string[] = []
  const openId = door.openId()
  /** What stands done, or taken back, page by page: the open page's own is the step's to move. */
  const state = new Map<string, PageChange>()

  /** Makes a change where it belongs and holds what was made of it. A second reading of the same page
   *  (its crash backup) does not count again. */
  const make = <T extends object>(change: PageChange, first?: (held: T) => void): Change<T> => {
    let counted = false
    return (held) => {
      const result = changePage(held, change)
      if (!counted) {
        counted = true
        first?.(held)
        state.set(change.id, result.done)
        if (result.missed > 0) missed.set(change.id, result.missed)
      }
      return result.held
    }
  }
  const elsewhere = async (all: readonly PageChange[], keeps: boolean) => {
    await Promise.all(
      all.map(async (change) => {
        const { id } = change
        if (id === BRIEF) return door.brief(make(change))
        // Words that go are kept as a version; words put after the others take none away.
        const versioned = keeps && change.texts.some(({ places }) => places.some((edits) => edits.some(({ start, end }) => end > start))) && !door.leftOpen(id)
        const saved = await door.closed(
          id,
          make(change, (doc) => {
            if (versioned && !door.versions(id).some(({ snapshot }) => snapshot.updatedAt === doc.updatedAt)) door.keep(doc)
          }),
        )
        if (!saved) {
          failed.push(id)
          state.delete(id)
        } else if (versioned && state.get(id)!.texts.length > 0) {
          // It is saved, and counts: one that cannot be read again goes without this version, and is not silence.
          const now = await door.read(id).catch(() => undefined)
          if (now) door.keep(now)
        }
      }),
    )
    // On the server as one act, not as the marks now and the words with the next batch: whoever comes back
    // meanwhile writes over the words as they are, and the act is not carried over what they wrote.
    door.send()
  }

  let done = true
  let line = Promise.resolve()
  /** The other way, the open page's own words by its own Undo where that is what is moving. */
  const turn = (withOwn: boolean) => {
    done = !done
    turned?.(done)
    line = line.then(async () => {
      const back = [...state.values()].map(undone)
      for (const change of back) state.set(change.id, change)
      const own = back.find(({ id }) => id === openId)
      if (withOwn && own && door.openId() === openId) door.open(make(own))
      await elsewhere(back.filter((change) => change !== own || (withOwn && door.openId() !== openId)), false)
    })
  }
  const also = (back: boolean) => {
    if (done === back) turn(false)
  }

  const own = changes.find(({ id }) => id === openId)
  const others = elsewhere(changes.filter((change) => change !== own), true)
  door.open(own ? make(own) : (doc) => doc, also)
  await others
  return {
    missed,
    failed,
    done: [...state.values()],
    travel: (back) => {
      if (done !== back) return false
      if (door.next(back) === also) door.travel(back)
      else turn(true)
      return true
    },
  }
}
