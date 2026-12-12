"use client"

import { useEffect, useRef } from "react"
import { useTheme } from "next-themes"
import { useReducedMotion } from "framer-motion"


const GAP = 32
const HOVER_RADIUS = 115
const PEAK_ALPHA = 0.24
const BRIGHT_ALPHA = 0.9
const TEXT_PROBE_INTERVAL = 0.12

const TRAIL_SAMPLES = 8
const HEAD_TAU = 0.045
const MAX_SPEED = 9000
const FADE_IN_RATE = 11
const FADE_OUT_RATE = 4.5
const SNAP_EPSILON = 0.75
const COLLAPSE_TAU = 0.055
const EXP_FLOOR = Math.exp(-4)

const SEGMENT_TAUS = [0.05, 0.075, 0.1, 0.135, 0.18, 0.24, 0.32]

function isOverText(x: number, y: number) {
  const hit = document.elementFromPoint(x, y)
  if (!hit) return false
  let el: Element | null = hit
  for (let depth = 0; el && depth < 6; depth++) {
    const tag = el.tagName
    if (tag === "P" || tag === "H1" || tag === "H2" || tag === "H3" || tag === "SPAN" || tag === "A") {
      return true
    }
    el = el.parentElement
  }
  return false
}

const ASCII_RAMP = ":+*xX#@"
const GLYPH_SIZE = 14
const GLYPH_INK_BOOST = 1.5


function exponentialFalloff(distance: number, radius: number) {
  const t = Math.min(Math.max(distance / Math.max(radius, 1e-6), 0), 1)
  return (Math.exp(-4 * t * t) - EXP_FLOOR) / (1 - EXP_FLOOR)
}

function distanceToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
) {
  const pax = px - ax
  const pay = py - ay
  const bax = bx - ax
  const bay = by - ay
  const h = Math.min(Math.max((pax * bax + pay * bay) / Math.max(bax * bax + bay * bay, 1e-6), 0), 1)
  const dx = pax - bax * h
  const dy = pay - bay * h
  return Math.sqrt(dx * dx + dy * dy)
}

export default function DotGridLight() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { resolvedTheme } = useTheme()
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (resolvedTheme !== "dark") return
    if (prefersReducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const rawCtx = canvas.getContext("2d")
    if (!rawCtx) return

    const context: CanvasRenderingContext2D = rawCtx
    const surface: HTMLCanvasElement = canvas

    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return

    let width = 0
    let height = 0
    let dpr = 1
    let dirty: [number, number, number, number] | null = null

    const trail = new Float64Array(TRAIL_SAMPLES * 2)
    let seeded = false
    let pointerX = 0
    let pointerY = 0
    let headX = 0
    let headY = 0
    let pointerInside = false
    let intensity = 0
    let rafId = 0
    let lastTime = 0
    let ceiling = PEAK_ALPHA
    let overText = false
    let sinceProbe = 0

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      surface.width = Math.round(width * dpr)
      surface.height = Math.round(height * dpr)
      surface.style.width = `${width}px`
      surface.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.font = `${GLYPH_SIZE}px "Geist Mono", "Geist Mono Fallback", ui-monospace, monospace`
      context.textAlign = "center"
      context.textBaseline = "middle"
      dirty = null
      context.clearRect(0, 0, width, height)
      wake()
    }

    function integrate(dt: number) {
      if (!seeded) {
        headX = pointerX
        headY = pointerY
        for (let i = 0; i < TRAIL_SAMPLES; i++) {
          trail[i * 2] = headX
          trail[i * 2 + 1] = headY
        }
        seeded = true
        return false
      }

      const maxStep = MAX_SPEED * dt
      let gx = pointerX - headX
      let gy = pointerY - headY
      const gap = Math.hypot(gx, gy)
      if (gap > maxStep && gap > 0) {
        gx = (gx / gap) * maxStep
        gy = (gy / gap) * maxStep
      }

      const kHead = 1 - Math.exp(-dt / HEAD_TAU)
      headX += gx * kHead
      headY += gy * kHead

      const headArrived = Math.hypot(pointerX - headX, pointerY - headY) < SNAP_EPSILON
      if (headArrived) {
        headX = pointerX
        headY = pointerY
      }

      trail[0] = headX
      trail[1] = headY

      if (headArrived) {
        const k = 1 - Math.exp(-dt / COLLAPSE_TAU)
        for (let i = 1; i < TRAIL_SAMPLES; i++) {
          let sx = trail[i * 2] + (headX - trail[i * 2]) * k
          let sy = trail[i * 2 + 1] + (headY - trail[i * 2 + 1]) * k
          if (Math.hypot(headX - sx, headY - sy) < SNAP_EPSILON) {
            sx = headX
            sy = headY
          }
          trail[i * 2] = sx
          trail[i * 2 + 1] = sy
        }
      } else {
        for (let i = 1; i < TRAIL_SAMPLES; i++) {
          const tau = SEGMENT_TAUS[i - 1]
          const k = 1 - Math.exp(-dt / tau)
          let sx = trail[i * 2] + (trail[(i - 1) * 2] - trail[i * 2]) * k
          let sy = trail[i * 2 + 1] + (trail[(i - 1) * 2 + 1] - trail[i * 2 + 1]) * k
          if (Math.hypot(trail[(i - 1) * 2] - sx, trail[(i - 1) * 2 + 1] - sy) < SNAP_EPSILON) {
            sx = trail[(i - 1) * 2]
            sy = trail[(i - 1) * 2 + 1]
          }
          trail[i * 2] = sx
          trail[i * 2 + 1] = sy
        }
      }

      let parked = headArrived
      for (let i = 1; i < TRAIL_SAMPLES && parked; i++) {
        if (trail[i * 2] !== headX || trail[i * 2 + 1] !== headY) parked = false
      }
      return parked
    }

    function draw() {
      if (dirty) {
        const [dx, dy, dw, dh] = dirty
        context.clearRect(dx, dy, dw, dh)
      }

      const tailRadius = HOVER_RADIUS * 0.42

      let minX = headX - HOVER_RADIUS
      let maxX = headX + HOVER_RADIUS
      let minY = headY - HOVER_RADIUS
      let maxY = headY + HOVER_RADIUS
      for (let i = 1; i < TRAIL_SAMPLES; i++) {
        minX = Math.min(minX, trail[i * 2] - tailRadius)
        maxX = Math.max(maxX, trail[i * 2] + tailRadius)
        minY = Math.min(minY, trail[i * 2 + 1] - tailRadius)
        maxY = Math.max(maxY, trail[i * 2 + 1] + tailRadius)
      }

      const originX = (width - GAP) / 2 + 1
      const originY = (height - GAP) / 2 + 1

      const kFrom = Math.ceil((minX - originX) / GAP)
      const kTo = Math.floor((maxX - originX) / GAP)
      const jFrom = Math.ceil((minY - originY) / GAP)
      const jTo = Math.floor((maxY - originY) / GAP)

      let drawn = false
      let boxMinX = Infinity
      let boxMinY = Infinity
      let boxMaxX = -Infinity
      let boxMaxY = -Infinity

      for (let j = jFrom; j <= jTo; j++) {
        const y = originY + j * GAP
        for (let k = kFrom; k <= kTo; k++) {
          const x = originX + k * GAP

          const dx = x - headX
          const dy = y - headY
          let influence = exponentialFalloff(Math.sqrt(dx * dx + dy * dy), HOVER_RADIUS)

          for (let i = 0; i < TRAIL_SAMPLES - 1; i++) {
            const along = (i + 0.5) / (TRAIL_SAMPLES - 1)
            const radius = HOVER_RADIUS * (0.42 + (0.22 - 0.42) * along)
            const fade = 0.62 + 0.38 * Math.pow(1 - along, 0.85)
            const atSegment =
              exponentialFalloff(
                distanceToSegment(
                  x,
                  y,
                  trail[i * 2],
                  trail[i * 2 + 1],
                  trail[i * 2 + 2],
                  trail[i * 2 + 3]
                ),
                radius
              ) * fade
            if (atSegment > influence) influence = atSegment
          }

          influence *= intensity
          if (influence < 0.004) continue

          const glyph =
            ASCII_RAMP[
              Math.min(ASCII_RAMP.length - 1, Math.floor(influence * ASCII_RAMP.length))
            ]
          context.fillStyle = `rgba(255, 255, 255, ${Math.min(
            1,
            influence * ceiling * GLYPH_INK_BOOST
          )})`
          context.fillText(glyph, x, y)

          const half = GLYPH_SIZE * 0.6
          drawn = true
          boxMinX = Math.min(boxMinX, x - half)
          boxMinY = Math.min(boxMinY, y - half)
          boxMaxX = Math.max(boxMaxX, x + half)
          boxMaxY = Math.max(boxMaxY, y + half)
        }
      }

      dirty = drawn ? [boxMinX, boxMinY, boxMaxX - boxMinX, boxMaxY - boxMinY] : null
    }

    function tick(now: number) {
      const dt = lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const target = pointerInside ? 1 : 0
      const rate = pointerInside ? FADE_IN_RATE : FADE_OUT_RATE
      intensity += (target - intensity) * (1 - Math.exp(-rate * dt))
      if (Math.abs(target - intensity) < 0.001) intensity = target

      sinceProbe += dt
      if (pointerInside && sinceProbe >= TEXT_PROBE_INTERVAL) {
        sinceProbe = 0
        overText = isOverText(pointerX, pointerY)
      }
      const ceilingTarget = overText ? PEAK_ALPHA : BRIGHT_ALPHA
      ceiling += (ceilingTarget - ceiling) * (1 - Math.exp(-7 * dt))
      if (Math.abs(ceilingTarget - ceiling) < 0.001) ceiling = ceilingTarget

      const parked = integrate(dt)

      if (parked && intensity === target && ceiling === ceilingTarget) {
        rafId = 0
        lastTime = 0
        return
      }

      draw()
      rafId = requestAnimationFrame(tick)
    }

    function wake() {
      if (rafId === 0) {
        lastTime = 0
        rafId = requestAnimationFrame(tick)
      }
    }

    function onPointerMove(event: PointerEvent) {
      pointerX = event.clientX
      pointerY = event.clientY
      pointerInside = true
      wake()
    }

    function onPointerLeave() {
      pointerInside = false
      wake()
    }

    function onVisibilityChange() {
      if (document.hidden) {
        cancelAnimationFrame(rafId)
        rafId = 0
        lastTime = 0
      }
    }

    resize()
    wake()

    window.addEventListener("resize", resize)
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    document.addEventListener("pointerleave", onPointerLeave)
    document.addEventListener("visibilitychange", onVisibilityChange)

    return () => {
      cancelAnimationFrame(rafId)
      rafId = 0
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onPointerMove)
      document.removeEventListener("pointerleave", onPointerLeave)
      document.removeEventListener("visibilitychange", onVisibilityChange)
    }
  }, [resolvedTheme, prefersReducedMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none"
    />
  )
}
