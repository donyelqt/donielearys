"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"


export const HERO_READY = "doniele:hero-ready"

const SEEN_KEY = "heroTourSeen"

const DWELL_MS = 2400
const TYPE_MS = 26
const TRAVEL_MS = 780
const FIRST_DELAY_MS = 700
const BUBBLE_W = 300
const ARROW_TIP = 6
const BUBBLE_MARGIN = 12
const GAP = 28
const CURSOR_W = 26
const COMPACT_QUERY = "(max-width: 767px)"
const COMPACT_CURSOR_W = 26
const COMPACT_ARROW_TIP = 6
const COMPACT_BUBBLE_W = 220
const COMPACT_MARGIN = 8
const COMPACT_GAP = 28
const COMPACT_TRAVEL_MS = 560
const COMPACT_TYPE_MS = 14
const COMPACT_DWELL_MS = 1900


type Align = "up" | "down" | "left" | "right"

interface Step {
  target: string
  text: string
  side: Align
}

const STEPS: Step[] = [
  {
    target: "[data-tour='role']",
    text: "I'm Doniele. I build AI systems and the infrastructure behind them.",
    side: "down",
  },
  {
    target: "[data-tour='name']",
    text: "Based in the Philippines, building across the United States and Southeast Asia.",
    side: "down",
  },
  {
    target: "[data-tour='subtext']",
    text: "From local deployments to global platforms. Shipped, not theoretical.",
    side: "down",
  },
  {
    target: "[data-tour='achievements']",
    text: "Reached Top 20 Global in the AMD hackathon. The achievements panel opens the full record.",
    side: "down",
  },
  {
    target: "[data-tour='ctas']",
    text: "The View Projects and Contact Me buttons sit under the headline.",
    side: "up",
  },
  {
    target: "[data-tour='social']",
    text: "GitHub and LinkedIn are the icons at the bottom of the hero.",
    side: "up",
  },
]

const EASE = (t: number) => 1 - Math.pow(1 - t, 3)

function hasSeenTour() {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === "1"
  } catch {
    return false
  }
}

export default function HeroTour() {
  const prefersReducedMotion = useReducedMotion()

  const [step, setStep] = useState(-1)
  const [active, setActive] = useState(false)
  const [typed, setTyped] = useState(0)
  const [alreadySeen, setAlreadySeen] = useState(() => hasSeenTour())
  const [done, setDone] = useState(false)
  const [replayVisible, setReplayVisible] = useState(false)
  const [side, setSide] = useState<Align>("down")
  const [bubbleLeft, setBubbleLeft] = useState(28)
  const [bubbleMax, setBubbleMax] = useState(BUBBLE_W)
  const [armed, setArmed] = useState(false)

  const arrowRef = useRef<HTMLDivElement | null>(null)
  const timers = useRef<number[]>([])
  const raf = useRef(0)
  const compactRef = useRef(false)

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }, [])

  const finish = useCallback(() => {
    clearTimers()
    cancelAnimationFrame(raf.current)
    setActive(false)
    setStep(-1)
    setDone(true)
    setReplayVisible(true)
    setAlreadySeen(true)
    setArmed(false)
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1")
    } catch {
    }
  }, [clearTimers])
  const dismiss = useCallback(() => {
    clearTimers()
    cancelAnimationFrame(raf.current)
    setActive(false)
    setStep(-1)
    setDone(false)
    setReplayVisible(true)
    setArmed(false)
  }, [clearTimers])
  useEffect(() => {
    const query = window.matchMedia(COMPACT_QUERY)
    const update = () => {
      const next = query.matches
      const changed = compactRef.current !== next
      compactRef.current = next
      if (changed && active) dismiss()
    }
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [active, dismiss])

  const run = useCallback(() => {
    if (prefersReducedMotion) return
    setDone(false)
    setReplayVisible(false)
    setAlreadySeen(false)
    setArmed(false)
    setActive(true)
    clearTimers()

    let index = 0

    const goToStep = (i: number) => {
      const stepDef = STEPS[i]
      const el = document.querySelector(stepDef.target)
      if (!el) {
        if (i + 1 < STEPS.length) goToStep(i + 1)
        else finish()
        return
      }
      const compact = compactRef.current
      const cursorW = compact ? COMPACT_CURSOR_W : CURSOR_W
      const arrowTip = compact ? COMPACT_ARROW_TIP : ARROW_TIP
      const bubbleW = compact ? COMPACT_BUBBLE_W : BUBBLE_W
      const margin = compact ? COMPACT_MARGIN : BUBBLE_MARGIN
      const gap = compact ? COMPACT_GAP : GAP
      const travelMs = compact ? COMPACT_TRAVEL_MS : TRAVEL_MS
      const typeMs = compact ? COMPACT_TYPE_MS : TYPE_MS
      const dwellMs = compact ? COMPACT_DWELL_MS : DWELL_MS

      const rect = el.getBoundingClientRect()
      const arrow = arrowRef.current
      if (!arrow) return

      const roomRight = window.innerWidth - rect.right
      let bubbleOnLeft = roomRight < bubbleW + 46
      let toX = bubbleOnLeft ? rect.left - arrowTip : rect.right - arrowTip
      if (compact) {
        const rightSideFits = window.innerWidth - margin - (rect.right - arrowTip + gap) >= bubbleW
        const rightArrowWithLeftBubbleFits = rect.right - arrowTip - (gap - cursorW) - bubbleW >= margin
        const leftArrowWithRightBubbleFits = window.innerWidth - margin - (rect.left - arrowTip + gap) >= bubbleW
        if (rightSideFits) {
          bubbleOnLeft = false
          toX = rect.right - arrowTip
        } else if (rightArrowWithLeftBubbleFits) {
          bubbleOnLeft = true
          toX = rect.right - arrowTip
        } else if (leftArrowWithRightBubbleFits) {
          bubbleOnLeft = false
          toX = rect.left - arrowTip
        } else {
          bubbleOnLeft = true
          toX = rect.right - arrowTip
        }
      }
      const toY = rect.top + rect.height / 2 - arrowTip
      let fromX = Number(arrow.dataset.x ?? toX)
      let fromY = Number(arrow.dataset.y ?? toY)
      if (compact && Math.abs(toX - fromX) > window.innerWidth - margin * 2 - 120) {
        fromX = toX
        fromY = toY
      }
      arrow.style.transform = `translate3d(${fromX}px, ${fromY}px, 0)`
      arrow.dataset.x = String(toX)
      setArmed(true)
      arrow.dataset.y = String(toY)
      setSide(stepDef.side)
      const pathMin = Math.min(fromX, toX)
      const pathMax = Math.max(fromX, toX)
      const bubbleMax = Math.max(
        0,
        Math.min(
          bubbleW,
          window.innerWidth - margin * 2 - (pathMax - pathMin)
        )
      )
      const preferred = bubbleOnLeft ? cursorW - gap - bubbleMax : gap
      const minLeft = margin - pathMin
      const maxLeft = window.innerWidth - margin - bubbleMax - pathMax
      setBubbleMax(bubbleMax)
      setBubbleLeft(Math.min(Math.max(preferred, minLeft), Math.max(minLeft, maxLeft)))

      const travelStart = performance.now()
      cancelAnimationFrame(raf.current)
      const travel = (now: number) => {
        const t = Math.min(1, (now - travelStart) / travelMs)
        const e = EASE(t)
        arrow.style.transform = `translate3d(${fromX + (toX - fromX) * e}px, ${
          fromY + (toY - fromY) * e
        }px, 0)`
        if (t < 1) raf.current = requestAnimationFrame(travel)
      }
      raf.current = requestAnimationFrame(travel)

      timers.current.push(
        window.setTimeout(() => {
          setStep(i)
          setTyped(0)
        }, travelMs)
      )

      for (let c = 1; c <= stepDef.text.length; c++) {
        timers.current.push(
          window.setTimeout(() => setTyped(c), travelMs + c * typeMs)
        )
      }

      const typedMs = travelMs + stepDef.text.length * typeMs
      timers.current.push(
        window.setTimeout(
          () => {
            index = i + 1
            if (index < STEPS.length) goToStep(index)
            else finish()
          },
          typedMs + dwellMs
        )
      )
    }

    timers.current.push(window.setTimeout(() => goToStep(0), FIRST_DELAY_MS))
  }, [clearTimers, finish, prefersReducedMotion])

  const replay = useCallback(() => {
    if (window.location.pathname !== "/") {
      window.location.assign("/")
      return
    }
    window.scrollTo({ top: 0, behavior: "instant" })
    run()
  }, [run])

  useEffect(() => {
    if (prefersReducedMotion || alreadySeen) return
    const onReady = () => run()
    if (document.documentElement.hasAttribute(HERO_READY)) {
      onReady()
      return
    }
    document.addEventListener(HERO_READY, onReady)
    return () => document.removeEventListener(HERO_READY, onReady)
  }, [run, prefersReducedMotion, alreadySeen])



  useEffect(() => {
    if (!active || done || prefersReducedMotion) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const OPTS: AddEventListenerOptions = { passive: false }
    const stopScroll = (event: Event) => event.preventDefault()
    window.addEventListener("wheel", stopScroll, OPTS)
    window.addEventListener("touchmove", stopScroll, OPTS)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        finish()
        return
      }
      const target = event.target
      if (target instanceof Element && target.closest("[data-tour-ui]")) return
      if (event.key === "Enter" || event.key === " ") event.preventDefault()
    }
    window.addEventListener("keydown", onKeyDown, true)

    return () => {
      window.removeEventListener("wheel", stopScroll, OPTS)
      window.removeEventListener("touchmove", stopScroll, OPTS)
      window.removeEventListener("keydown", onKeyDown, true)
      document.body.style.overflow = previousOverflow
    }
  }, [active, done, prefersReducedMotion, finish])

  useEffect(() => {
    return () => {
      clearTimers()
      cancelAnimationFrame(raf.current)
    }
  }, [clearTimers])

  if (prefersReducedMotion) return null

  const stepDef = step >= 0 ? STEPS[step] : null

  return (
    <>
      {active && !done && (
        <div
          data-tour-ui
          className="fixed inset-0 z-[80] touch-none overscroll-contain"
        />
      )}
      {active && (
        <div
          ref={arrowRef}
          id="heroTourCursor"
          aria-hidden="true"
          className={`fixed top-0 left-0 z-[90] pointer-events-none transition-opacity duration-150 ${armed ? "opacity-100" : "opacity-0"}`}
        >
          <svg className="block h-[26px] w-[26px]" viewBox="0 0 24 24" fill="none">
            <path
              d="M5.5 5.5l3.9 11.7 2.2-5.6 5.6-2.2-11.7-3.9z"
              fill="none"
              stroke="hsl(var(--background))"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M5.5 5.5l3.9 11.7 2.2-5.6 5.6-2.2-11.7-3.9z"
              fill="hsl(var(--crimson))"
            />
          </svg>
          <div
            className={`tour-tooltip absolute flex w-max max-w-[220px] md:max-w-[300px] flex-col gap-1 bg-foreground px-2 py-1.5 md:px-3 md:py-2 font-mono text-[11px] md:text-[12px] leading-[1.45] md:leading-[1.5] text-background shadow-[0_10px_28px_-12px_rgba(0,0,0,0.55)] ${
              side === "up" ? "bottom-2" : "top-2"
            }`}
            style={{ left: bubbleLeft, maxWidth: bubbleMax }}
          >
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.16em] text-crimson">
              Doniele Agent
            </span>
            <span className="flex flex-wrap items-start">
              {(() => {
                const words = stepDef?.text.split(" ") ?? []
                let cursor = 0
                return words.map((word, wi) => {
                  const chars = Array.from(word)
                  const start = cursor
                  cursor += chars.length
                  return (
                    <span key={`${step}-w${wi}`} className="whitespace-nowrap">
                      {chars.map((ch, ci) => (
                        <span
                          key={ci}
                          className={start + ci < typed ? "" : "hidden"}
                        >
                          {ch}
                        </span>
                      ))}
                      {wi < words.length - 1 && (
                        <span className={cursor < typed ? "" : "hidden"}>
                          {"\u00a0"}
                        </span>
                      )}
                    </span>
                  )
                })
              })()}
              {typed < (stepDef?.text.length ?? 0) && (
                <span className="ml-px inline-block h-[13px] w-[1px] md:h-[15px] md:w-[1.5px] animate-cursor-blink bg-background" />
              )}
            </span>
          </div>
        </div>
      )}

      {active && stepDef ? (
        <span className="sr-only" role="status" aria-live="polite">
          {stepDef.text}
        </span>
      ) : null}

      {active && !done && (
        <button
          type="button"
          data-tour-ui
          onClick={finish}
          className="fixed right-4 top-16 z-[90] flex min-h-11 items-center gap-2 border border-foreground/20 bg-background/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/70 backdrop-blur-sm transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground md:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] md:left-5 md:right-auto md:top-auto md:min-h-0 md:px-3 md:py-1.5"
        >
          <span className="text-crimson/60" aria-hidden="true">
            ▸
          </span>
          Skip tour
        </button>
      )}

      {replayVisible && done && (
        <button
          type="button"
          onClick={replay}
          data-tour-ui
          className="fixed right-4 top-16 z-[90] flex min-h-11 items-center gap-2 border border-foreground/20 bg-background/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/80 backdrop-blur-sm transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground md:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] md:left-5 md:right-auto md:top-auto md:min-h-0 md:px-3 md:py-1.5"
        >
          <span className="text-crimson" aria-hidden="true">
            ▸
          </span>
          Take the tour again
        </button>
      )}
    </>
  )
}
