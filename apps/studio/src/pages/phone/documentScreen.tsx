/**
 * THE DOCUMENT'S SCREEN ON A PHONE (ADR 0247; the phone design's §6.2, §1.7 and §6.21): its
 * one top bar, in the state the page is in, and the bar sliding away while the writer reads.
 *
 * THREE STATES, ONE SCREEN (§6.2). Each state's bar holds what that state needs, leading to
 * trailing:
 *  · Reading (the keyboard down): Back, the document's title, the comment count while threads
 *    are open, Outline, More.
 *  · Writing (the caret in the page, or Find/Replace docked on the keyboard, the keyboard
 *    up): Back, the title, More, then Done, which ends typing: the keyboard goes and the
 *    page stays where it was. Undo and Redo stand on the bar on the keyboard now, not here
 *    (§6.4; P1D). Find's own row is not inside `.pc-editor` (`shared/phone/pageHasFocus.ts`'s
 *    check), so it is this screen's own second reason the keyboard is up (`findOpen` below).
 *  · Reading View (More ▸ Reading View, or a document shared as Commenting or View only): as
 *    Reading, with Edit last where the writer may edit.
 * The second line under the title says the state that limits the page ("View only",
 * "Commenting").
 *
 * THE BAR SLIDES AWAY on the writer's drag up the page and comes back on a drag down, or at
 * the page's top (§1.7: iA Writer "hides the toolbars above and below the Editor and Preview
 * when scrolling"; HIG Toolbars allows it with a reliable way back). Only the writer's own
 * drag moves it, never the page's scroll that keeps the caret in view: a drag is a touch that
 * moves, or a wheel. In Focus, and on a phone on its side, it also slides away as soon as the
 * writer types (§6.2, §6.21). While it is away it takes no focus.
 *
 * The bar stands at the top of the visual viewport (`visualViewportFrame.ts`), so while the
 * keyboard is up it stays where the writer sees it whatever Safari pans.
 *
 * Fetched only where it is drawn, at a phone's size (ADR 0129's budget).
 *
 * Precedent: `reference/patterns/the-navigation-stack.md` (the bar, Back, the title) and
 * `reference/patterns/the-overflow-menu.md` (More), laid out by the phone design's §6.2 and
 * §3.1 (`reference/phone-design-2026-09-26/phone-design.md`): Pages', Notes' and Docs' one
 * bar over the page, Notes' Done after its More, Pages' Reading View with Edit, Docs for
 * Android's second line for "View only".
 */
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import type { MenuBarAction, MenuBarItem } from '@/pages/editor/MenuBar'
import { LOCAL_ACTS } from '@/pages/phone/localActs'
import { CommentIcon, OutlineIcon } from '@/shared/icons'
import { usePageHasFocus } from '@/shared/phone/pageHasFocus'
import { BarIconButton, TopBar, type TopBarBack } from '@/shared/phone/TopBar'
import { useVisualViewportFrame } from '@/shared/phone/visualViewportFrame'
import { useWordCounterChoice } from '@/shared/phone/wordCounterChoice'
import { MoreButton } from './MoreButton'
import type { LensScreenProps } from './fullScreens'
import type { PhoneHistoryProps } from './historyAndCuts'
import './documentScreen.css'

/** The document's full screens (§6.17 to §6.19), fetched the first time one opens, with the
 *  desk's lenses they draw over, which stay in their own chunk. */
const LensScreen = lazy(() =>
  Promise.all([import('./fullScreens'), import('@/pages/editor/readLenses')]).then(([screens, lenses]) => ({
    default: screens.lensScreenOver(lenses),
  })),
)

/** Version history and a version's page (§6.20), fetched the first time More opens it. */
const History = lazy(() => import('./historyAndCuts').then((m) => ({ default: m.PhoneHistory })))

export type DocumentState = 'reading' | 'writing' | 'reading-view'

export interface DocumentTopBarProps {
  /** The document's title. */
  title: string
  back: TopBarBack
  /** The field in the title's place while the document is renamed. */
  titleField?: ReactNode
  /** Reading View: chosen from More, or the only state where the writer's role cannot edit. */
  readingView: boolean
  /** What limits the page: a viewer's or a commenter's role, else none (the writer edits). */
  role: 'viewer' | 'commenter' | null
  /** A shared project out of reach of the server. */
  offline: boolean
  /** The open threads: their count, and the Comments it opens. */
  comments: { count: number; open: boolean; onOpen: () => void }
  /** The Outline: its sheet, and whether a filter is on. */
  outline?: { open: boolean; filtered: boolean; onOpen: () => void }
  /** Word count (§6.14): More's "Word count"; View options' "Show Word Count" is the counter's. */
  onWordCount?: () => void
  /** The document's More with the screen's own rows handed in (`app/phoneMenus.ts`). */
  buildMore?: (locals: readonly MenuBarAction[]) => MenuBarItem[]
  /** Reading View on or off (More's "Reading View", the bar's Edit). */
  onReadingView: (on: boolean) => void
  /** "Request edit access", for a viewer or a commenter (S-16). */
  onAskToEdit: () => void
  /** Slide away as soon as the writer types: in Focus, and on a phone on its side. */
  hidesOnTyping: boolean
  /** Controls a phone on its side puts in the one bar (the bar on the keyboard's acts). */
  acts?: ReactNode
  /** Find/Replace docked on the keyboard (`EditorPage.tsx`'s `findOpen`): the writing's own
   * focus check does not see it, so this screen takes it as a second "the keyboard is up". */
  findOpen?: boolean
  /** Format or Insert stands in the keyboard's place (§6.6): the same kind of second reason
   *  as `findOpen`, above (`FormattingToolbar.tsx`'s `onSheetOpenChange`). */
  keyboardSheetOpen?: boolean
  /** Done, while a sheet is open: ends it without raising the keyboard back up
   *  (`FormattingToolbar.tsx`'s `registerEndKeyboardSheet`). */
  onEndTyping?: () => void
  /** A full screen More opened over the page: the Teleprompter, Preview or Side by side. */
  fullScreen?: Omit<LensScreenProps, 'documentTitle'>
  /** Version history, More's row, over the page; with a version picked, its page. */
  history?: Omit<PhoneHistoryProps, 'documentTitle'>
}

/** Writing's Done, or Find's: the keyboard goes, the page stays where it was. */
function endTyping(): void {
  const active = document.activeElement
  if (active instanceof HTMLElement && (active.closest('.pc-editor') || active.closest('.ed-find'))) active.blur()
}

/** A drag must travel this far, one way, before the bar moves. */
const DRAG_AT_LEAST = 8

/**
 * Whether the bar is away: the writer's drag up the page takes it, a drag down or the page's
 * top brings it back, and in Focus or on its side typing takes it too.
 */
function useBarAway(hidesOnTyping: boolean): boolean {
  const [away, setAway] = useState(false)
  const typingRef = useRef(hidesOnTyping)
  typingRef.current = hidesOnTyping
  useEffect(() => {
    let lastY: number | null = null
    let travelled = 0
    const settle = (delta: number) => {
      // The travel restarts when the finger turns.
      if (Math.sign(delta) !== Math.sign(travelled)) travelled = 0
      travelled += delta
      if (travelled <= -DRAG_AT_LEAST && window.scrollY > 0) setAway(true)
      else if (travelled >= DRAG_AT_LEAST) setAway(false)
    }
    const onTouchStart = (event: TouchEvent) => {
      lastY = event.touches[0]?.clientY ?? null
      travelled = 0
    }
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY
      if (y === undefined || lastY === null) return
      settle(y - lastY)
      lastY = y
    }
    const onTouchEnd = () => {
      lastY = null
    }
    // A wheel or a trackpad in a window this small is a drag too: down the page takes the bar.
    const onWheel = (event: WheelEvent) => settle(-event.deltaY)
    // At the page's top the bar is always there (a tap on the status bar lands here too).
    const onScroll = () => {
      if (window.scrollY <= 0) setAway(false)
    }
    // Typing, in Focus or on its side: the writing's own input, never a field in a sheet.
    const onInput = (event: Event) => {
      if (!typingRef.current) return
      const target = event.target
      if (target instanceof Element && target.closest('.pc-editor')) setAway(true)
    }
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchEnd, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('beforeinput', onInput, true)
    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('beforeinput', onInput, true)
    }
  }, [])
  return away
}

export function DocumentTopBar({
  title,
  back,
  titleField,
  readingView,
  role,
  offline,
  comments,
  outline,
  onWordCount,
  buildMore,
  onReadingView,
  onAskToEdit,
  hidesOnTyping,
  acts,
  findOpen = false,
  keyboardSheetOpen = false,
  onEndTyping,
  fullScreen,
  history,
}: DocumentTopBarProps) {
  const away = useBarAway(hidesOnTyping)
  const [counter, setCounter] = useWordCounterChoice()
  // The bar stands where the writer sees it while the keyboard is up, as a sheet does.
  useVisualViewportFrame(true)
  const typing = usePageHasFocus() || findOpen || keyboardSheetOpen
  const state: DocumentState = readingView ? 'reading-view' : typing ? 'writing' : 'reading'
  const writing = state === 'writing'
  // A bar holding the name being typed stays.
  const hidden = away && titleField === undefined
  // Going into Reading View the keyboard goes; coming out places no caret, the next tap does.
  const setReadingView = (on: boolean) => {
    if (on) endTyping()
    onReadingView(on)
  }
  // The screen's own rows in its More (§6.9): Request edit access for a viewer or a commenter, else
  // Reading View (Edit while in it); Comments; Word count, and View options' Show Word Count,
  // ticked while the counter shows (Pages' own toggle).
  const locals: MenuBarAction[] = [
    role !== null
      ? { kind: 'action', id: LOCAL_ACTS.askToEdit, label: 'Request edit access', run: onAskToEdit }
      : { kind: 'action', id: LOCAL_ACTS.readingView, label: readingView ? 'Edit' : 'Reading View', run: () => setReadingView(!readingView) },
    { kind: 'action', id: LOCAL_ACTS.comments, label: 'Comments', run: comments.onOpen },
    ...(onWordCount
      ? ([
          { kind: 'action', id: LOCAL_ACTS.wordCount, label: 'Word count', run: onWordCount },
          {
            kind: 'action',
            id: LOCAL_ACTS.showWordCount,
            label: 'Show Word Count',
            checked: counter.shown,
            run: () => setCounter({ ...counter, shown: !counter.shown }),
          },
        ] satisfies MenuBarAction[])
      : []),
  ]
  // The second line: what limits the page, and a shared project out of reach, joined " · ".
  // The words are the desk's: the share window's roles, `SaveStatus`'s "Offline".
  const subtitle =
    [role === 'viewer' ? 'View only' : role === 'commenter' ? 'Commenting' : null, offline ? 'Offline' : null]
      .filter((part) => part !== null)
      .join(' · ') || undefined
  // While the writer writes, a press on the bar's buttons leaves the focus in the page
  // (`phone-keyboard-findings.md` §4 point 8): the keyboard and the selection stay, and the
  // bar does not change to Reading's buttons under the finger before the press lands.
  // Done lowers the keyboard itself; a menu takes the focus when it opens.
  const barRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const bar = barRef.current
    if (!bar || !writing) return
    const keepFocus = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('button')) event.preventDefault()
    }
    bar.addEventListener('mousedown', keepFocus)
    return () => bar.removeEventListener('mousedown', keepFocus)
  }, [writing])
  return (
    <>
      {fullScreen ? (
        <Suspense fallback={null}>
          <LensScreen {...fullScreen} documentTitle={title} />
        </Suspense>
      ) : null}
      {history ? (
        <Suspense fallback={null}>
          <History {...history} documentTitle={title} />
        </Suspense>
      ) : null}
      <div ref={barRef} className="phone-document-bar" data-away={hidden || undefined} inert={hidden || undefined}>
        <TopBar
          className="phone-bar--editor"
          surface="card"
          title={title}
          subtitle={subtitle}
          titleField={titleField}
          back={back}
          actions={
            <>
              {acts}
              {!writing && comments.count > 0 ? (
                <BarIconButton
                  label="Comments"
                  icon={<CommentIcon size={24} />}
                  count={comments.count}
                  expanded={comments.open}
                  haspopup="dialog"
                  onPress={comments.onOpen}
                />
              ) : null}
              {!writing && outline ? (
                <BarIconButton
                  label="Outline"
                  icon={<OutlineIcon size={24} />}
                  pressed={outline.filtered}
                  expanded={outline.open}
                  haspopup="dialog"
                  onPress={outline.onOpen}
                />
              ) : null}
              {buildMore ? <MoreButton items={() => buildMore(locals)} menuLabel={title} /> : null}
            </>
          }
          primary={
            writing
              ? {
                  label: 'Done',
                  onPress: () => {
                    endTyping()
                    onEndTyping?.()
                  },
                }
              : readingView && role === null
                ? { label: 'Edit', onPress: () => setReadingView(false) }
                : undefined
          }
        />
      </div>
    </>
  )
}

export { PHONE_SECTION_LINE } from './sectionLine'
