"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { PauseIcon, PlayIcon, RefreshIcon } from "@hugeicons/core-free-icons"
import { paintIntro } from "./intro"
import styles from "./showcase.module.css"

const duration = 3840
const frames = [
  ["Mark", 0],
  ["Scatter", 1080],
  ["Wordmark", 2100],
  ["Letters", 3270],
  ["Welcome", duration],
] as const

export function Opening() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const draw = useRef<ReturnType<typeof paintIntro> | null>(null)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const interacted = useRef(false)
  const playhead = useRef(0)

  useEffect(() => {
    const surface = canvas.current!
    const heading = title.current!
    const image = new Image()
    image.src = "/writing/onboarding/carbon-logo.svg"
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    function settle() {
      interacted.current = true
      setPlaying(false)
      setTime(duration)
    }
    if (motion.matches) settle()
    motion.addEventListener("change", settle)

    let disposed = false
    const resize = new ResizeObserver(() => {
      if (!surface.clientWidth || !heading.clientWidth) return
      try {
        draw.current = paintIntro(surface, image, heading)
        draw.current(playhead.current)
        setReady(true)
      } catch {
        setFailed(true)
        settle()
        resize.disconnect()
      }
    })
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.intersectionRatio >= 0.6 && !interacted.current) {
          interacted.current = true
          setPlaying(true)
        }
        if (!entry.isIntersecting) setPlaying(false)
      },
      { threshold: [0, 0.6] }
    )

    const font = getComputedStyle(heading)
    Promise.all([
      image.decode(),
      document.fonts.load(`500 48px ${font.fontFamily}`),
    ])
      .then(() => {
        if (disposed) return
        resize.observe(surface)
        resize.observe(heading)
        observer.observe(surface)
      })
      .catch(() => {
        if (!disposed) setFailed(true)
      })
    return () => {
      disposed = true
      resize.disconnect()
      observer.disconnect()
      motion.removeEventListener("change", settle)
    }
  }, [])

  useLayoutEffect(() => {
    playhead.current = time
    draw.current?.(time)
  }, [time])

  useEffect(() => {
    if (!playing || !ready) return
    const start = performance.now() - playhead.current
    let frame = requestAnimationFrame(tick)
    function tick(now: number) {
      const ms = Math.min(duration, Math.max(0, Math.round(now - start)))
      setTime(Math.round(ms / 10) * 10)
      if (ms < duration) frame = requestAnimationFrame(tick)
      else setPlaying(false)
    }
    return () => cancelAnimationFrame(frame)
  }, [playing, ready])

  function seek(value: number) {
    interacted.current = true
    setPlaying(false)
    setTime(value)
  }

  const reveal = failed ? 1 : Math.max(0, (time - 3320) / 520)
  const done = time === duration
  const label = playing ? "Pause" : done ? "Replay" : "Play"
  return (
    <div className={styles.dark}>
      <div className={styles.stage}>
        <canvas aria-hidden ref={canvas} />
        <div
          ref={title}
          className={styles.welcome}
          style={{
            opacity: failed ? 1 : Math.min(1, Math.max(0, (time - 3050) / 490)),
          }}
        >
          Welcome to Carbon
        </div>
        <div
          inert={reveal < 1}
          style={{
            opacity: reveal,
            transform: `translateY(${12 * (1 - reveal)}px)`,
          }}
        >
          <div className={styles.subtitle}>
            One workspace for you and your agents.
          </div>
          <a className={styles.start} href="#tour">
            Get started <span aria-hidden>→</span>
          </a>
        </div>
      </div>
      {!failed && (
        <div className={styles.player}>
          <div className={styles.timeline}>
            <button
              type="button"
              disabled={!ready}
              aria-label={label + " opening"}
              onClick={() => {
                interacted.current = true
                if (done) setTime(0)
                setPlaying(!playing)
              }}
            >
              <HugeiconsIcon
                icon={playing ? PauseIcon : done ? RefreshIcon : PlayIcon}
                size={17}
                aria-hidden
              />
            </button>
            <input
              type="range"
              min={0}
              max={duration}
              step={10}
              value={time}
              disabled={!ready}
              aria-label="Opening timeline"
              aria-valuetext={`${(time / 1000).toFixed(2)} seconds`}
              style={{
                backgroundSize: `${(100 * time) / duration}% 2px, 100% 2px`,
              }}
              onChange={(event) => seek(Number(event.target.value))}
            />
            <span aria-hidden>{(time / 1000).toFixed(2)} / 3.84</span>
          </div>
          <div className={styles.stops}>
            {frames.map(([name, ms], i) => (
              <button
                key={name}
                type="button"
                disabled={!ready}
                aria-pressed={
                  time >= ms && time < (frames[i + 1]?.[1] ?? Infinity)
                }
                onClick={() => seek(ms)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
