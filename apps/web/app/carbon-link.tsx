"use client"

import { useEffect, useRef } from "react"
import rows from "./carbon-halftone.json"
import styles from "./page.module.css"

const label = "Carbon"
const size = 24
const space = size + 4
const height = 36
const scale = size / 640
const radius = 8.4 * scale
const batches = 38
const travel = 0.38

function smooth(t: number) {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

function sampleLetters(text: HTMLElement, width: number) {
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return []
  canvas.width = width * 2
  canvas.height = height * 2
  const font = getComputedStyle(text)
  ctx.scale(2, 2)
  ctx.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`
  ctx.textBaseline = "middle"
  ctx.fillText(label, 0, height / 2)
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const points = []
  for (let i = 0; i < data.length / 4; i++) {
    if (data[i * 4 + 3]! > 128) {
      points.push({
        x: (i % canvas.width) / 2,
        y: Math.floor(i / canvas.width) / 2,
      })
    }
  }
  return points
}

function createMorph(canvas: HTMLCanvasElement, text: HTMLElement) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const width = Math.ceil(text.getBoundingClientRect().width) + space
  const letters = sampleLetters(text, width - space)
  if (!letters.length) return

  // Supersample the 570 circles from the 640px Carbon halftone SVG.
  canvas.width = width * 4
  canvas.height = height * 4
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  ctx.scale(4, 4)

  const dots = rows
    .flatMap((row) => row.x.map((x) => ({ x: x * scale, y: row.y * scale })))
    .map(({ x, y }, i) => ({
      x,
      y: y + (height - size) / 2,
      from: letters[(i * 137) % letters.length]!,
      delay: (((i * 7) % batches) / (batches - 1)) * (1 - travel),
      lift: Math.sin(i * 42) * 6 - 4,
    }))

  return (progress: number) => {
    ctx.clearRect(0, 0, width, height)
    if (!progress) return
    ctx.save()
    if (progress === 1) {
      ctx.beginPath()
      ctx.arc(size / 2, height / 2, size / 2, 0, 2 * Math.PI)
      ctx.clip()
    }
    ctx.beginPath()
    for (const dot of dots) {
      const t = smooth((progress - dot.delay) / travel)
      if (!t) continue
      const arc = 4 * t * (1 - t)
      const x = (space + dot.from.x) * (1 - t) + dot.x * t
      const y = dot.from.y * (1 - t) + dot.y * t + dot.lift * arc
      const r = radius * Math.min(1, t * 4) * (1 + 0.65 * arc)
      ctx.moveTo(x + r, y)
      ctx.arc(x, y, r, 0, 2 * Math.PI)
    }
    ctx.fill()
    ctx.restore()
  }
}

export function CarbonLink() {
  const linkRef = useRef<HTMLAnchorElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const link = linkRef.current
    const canvas = canvasRef.current
    const text = link?.querySelector("strong")
    if (!link || !canvas || !text) return

    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const hover = matchMedia("(hover: hover) and (pointer: fine)")
    let draw: ReturnType<typeof createMorph>
    let frame = 0
    let progress = 0
    let target = 0
    let previous = 0

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - previous)
      previous = now
      if (motion.matches) progress = target
      else if (target) progress = Math.min(1, progress + elapsed / 640)
      else progress = Math.max(0, progress - elapsed / 420)
      link.style.setProperty(
        "--logo-space",
        `${space * smooth(progress / travel)}px`
      )
      draw?.(progress)
      if (progress !== target) frame = requestAnimationFrame(tick)
    }

    const animate = (to: number) => {
      if (target === to) return
      draw ??= createMorph(canvas, text)
      if (!draw) return
      target = to
      cancelAnimationFrame(frame)
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const enter = (event: PointerEvent) => {
      if (hover.matches && event.pointerType !== "touch") animate(1)
    }
    const leave = () => animate(0)
    link.addEventListener("pointerenter", enter)
    link.addEventListener("pointerleave", leave)
    window.addEventListener("blur", leave)
    return () => {
      cancelAnimationFrame(frame)
      link.removeEventListener("pointerenter", enter)
      link.removeEventListener("pointerleave", leave)
      window.removeEventListener("blur", leave)
    }
  }, [])

  return (
    <a
      ref={linkRef}
      className={`${styles.socialLink} ${styles.carbonLink}`}
      href="https://carbonhq.sh"
      target="_blank"
      rel="noreferrer"
    >
      <canvas ref={canvasRef} width={0} height={0} aria-hidden="true" />
      <strong>{label}</strong>
    </a>
  )
}
