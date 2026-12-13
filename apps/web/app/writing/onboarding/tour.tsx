"use client"

// Adapted for the article from Carbon ADE (8a87648). Apache-2.0, see LICENSE.
import { useLayoutEffect, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons"
import { ATOM_COLORS } from "../atoms-renderer/looks"
import { molecule } from "../atoms-renderer/molecule"
import { ease, mix } from "./intro"
import {
  count,
  parts,
  position,
  project,
  tour,
  type Point,
  type Stop,
} from "./sculptures"
import styles from "./showcase.module.css"

function sculpture(
  ctx: CanvasRenderingContext2D,
  name: Exclude<Stop, "Atoms">,
  from: Point[],
  pose: Point[]
) {
  return (t: number, still: boolean) => {
    const sway = Math.sin(t * 0.7)
    const yaw =
      name === "Spaces"
        ? 0.42 + 0.17 * sway
        : name === "Tasks"
          ? 0.52 + 0.26 * t
          : 0.38 * sway
    const pitch =
      name === "Spaces"
        ? -0.2
        : name === "Tasks"
          ? -0.44 + 0.08 * Math.cos(t)
          : 0.16
    const progress = still ? 1 : ease(t / 0.78)
    ctx.clearRect(0, 0, 800, 640)
    ctx.fillStyle = "#f6f6f6"
    for (let i = 0; i < count; i++) {
      const [x, y, z] = project(position(name, i, t), yaw, pitch)
      const start = from[i] ?? [0, 0, 0]
      const k = ease(progress * 1.24 - (0.24 * (i % 29)) / 29)
      const lift = Math.sin(k * Math.PI) * 0.35
      const px = mix(start[0], x, k) + lift * Math.cos(i * 7)
      const py = mix(start[1], y, k) + lift * Math.sin(i * 7)
      const pz = mix(start[2], z, k)
      pose[i] = [px, py, pz]
      const scale = 200 / (1 - pz * 0.19)
      ctx.globalAlpha = Math.min(1, 0.14 + 0.86 * ease((pz + 1.1) / 2))
      ctx.beginPath()
      ctx.arc(
        400 + scale * px,
        320 + scale * py,
        1.8 + 0.86 * pz,
        0,
        2 * Math.PI
      )
      ctx.fill()
    }
  }
}

function Model({ name, paused }: { name: Stop; paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const pose = useRef<Point[]>([])
  const pause = useRef<((value: boolean) => void) | null>(null)

  useLayoutEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")!
    const previous = pose.current
    pose.current = []
    const paint =
      name === "Atoms" ? null : sculpture(ctx, name, previous, pose.current)
    const atom =
      name === "Atoms"
        ? molecule("carbon", 0, "idle", 320, ATOM_COLORS.blue, true)
        : null
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    let stopped = false
    let frame = 0
    let time = 0
    let last = 0

    function draw(delta: number, still: boolean) {
      if (atom) {
        ctx.clearRect(0, 0, 640, 640)
        atom(ctx, "idle", delta, still)
      }
      paint?.(time, still)
    }
    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      if (now - last < 24) return
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0
      time += delta
      last = now
      draw(delta, false)
    }
    function update() {
      cancelAnimationFrame(frame)
      last = 0
      if (motion.matches) draw(0, true)
      else if (visible && !stopped) frame = requestAnimationFrame(tick)
    }
    pause.current = (value) => {
      stopped = value
      if ((stopped || motion.matches) && time === 0) {
        time = 0.78
        draw(0, true)
      }
      update()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting
      update()
    })
    observer.observe(canvas)
    motion.addEventListener("change", update)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      motion.removeEventListener("change", update)
    }
  }, [name])
  useLayoutEffect(() => pause.current?.(paused), [name, paused])

  return (
    <canvas
      aria-hidden
      ref={ref}
      width={name === "Atoms" ? 640 : 800}
      height={640}
    />
  )
}

export function Tour() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const { name, title, copy } = tour[index]!
  return (
    <div className={styles.dark}>
      <div className={styles.tour}>
        <a className={styles.skip} href="#setup">
          {name === "Atoms" ? "Set up agents →" : "Skip tour"}
        </a>
        <button
          className={styles.pause}
          type="button"
          aria-label={paused ? "Resume sculpture" : "Pause sculpture"}
          onClick={() => setPaused(!paused)}
        >
          <HugeiconsIcon
            icon={paused ? PlayIcon : PauseIcon}
            size={16}
            aria-hidden
          />
        </button>
        <div className={styles.model}>
          <Model name={name} paused={paused} />
        </div>
        <div aria-live="polite" aria-atomic>
          <div className={styles.progress}>
            {name} · {index + 1} of {tour.length}
          </div>
          <div className={styles.headline}>{title}</div>
          <div className={styles.copy}>{copy}</div>
        </div>
      </div>
      <nav className={styles.places} aria-label="Carbon tour">
        {tour.map((stop, i) => (
          <button
            key={stop.name}
            type="button"
            aria-current={i === index ? "step" : undefined}
            onClick={() => setIndex(i)}
          >
            {stop.name}
          </button>
        ))}
      </nav>
    </div>
  )
}

export function House() {
  const [spread, setSpread] = useState(55)
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d")!
    const gap = spread / 100
    ctx.clearRect(0, 0, 1200, 820)
    const layers = [
      [-1.6, 0.58, "#202020"],
      [1.6, 0.58, "#555"],
      [0, -0.96, "#245cdb"],
    ] as const
    const top = -1.18 + layers[2][1] * gap
    const bottom = 1.1 + layers[0][1] * gap
    const scale = 680 / (bottom - top)
    parts.forEach((part, i) => {
      const [dx, dy, color] = layers[i]!
      ctx.fillStyle = color
      for (const point of part) {
        const [x, y, z] = project(point, 0.58, -0.32)
        ctx.globalAlpha = 0.65 + 0.3 * z
        ctx.beginPath()
        ctx.arc(
          600 + scale * (x + dx * gap),
          70 + scale * (y + dy * gap - top),
          3.7 + z,
          0,
          Math.PI * 2
        )
        ctx.fill()
      }
    })
  }, [spread])
  return (
    <div className={styles.house}>
      <canvas
        ref={ref}
        width={1200}
        height={820}
        role="img"
        aria-label="The front and side of the house in charcoal, with its roof and chimney in blue."
      />
      <div>
        <button type="button" onClick={() => setSpread(0)}>
          Assemble
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={spread}
          style={{ backgroundSize: `${spread}% 2px, 100% 2px` }}
          aria-label="Separate the parts of the house"
          aria-valuetext={spread + "% apart"}
          onChange={(event) => setSpread(Number(event.target.value))}
        />
        <button type="button" onClick={() => setSpread(100)}>
          Pull apart
        </button>
      </div>
    </div>
  )
}
