"use client"

import { useTheme } from "next-themes"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ATOM_COLORS, ATOM_LOOKS, type AtomLook } from "./atoms-renderer/looks"
import { molecule, type AtomPresence } from "./atoms-renderer/molecule"
import styles from "./atoms-visuals.module.css"

const presenceLabels = {
  idle: "Idle",
  thinking: "Thinking",
  working: "Working",
  waiting: "Waiting",
  blocked: "Blocked",
  done: "Done",
} satisfies Record<AtomPresence, string>

const presences: AtomPresence[] = [
  "idle",
  "working",
  "waiting",
  "blocked",
  "thinking",
  "done",
]

const tourInterval = 3000
const shapePalettes = [undefined, ATOM_COLORS.blue, ATOM_COLORS.teal, undefined]

export function AtomCanvas({
  look,
  color,
  state = "idle",
  size,
  replay = 0,
  from = "idle",
  seed = 0,
}: {
  look: AtomLook
  color?: string
  state?: AtomPresence
  size: number
  replay?: number
  from?: AtomPresence
  seed?: number
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === "dark"

  useLayoutEffect(() => {
    const node = canvas.current
    const context = node?.getContext("2d")
    if (!node || !context) return

    const pixels = Math.round(size * Math.min(window.devicePixelRatio || 1, 2))
    node.width = pixels
    node.height = pixels
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const draw = molecule(look, seed, replay ? from : state, size, color, dark)
    let frame = 0
    let last = performance.now()
    const started = last

    const paint = (now: number) => {
      const still = !replay || preference.matches
      context.clearRect(0, 0, pixels, pixels)
      const moving = draw(
        context,
        state,
        Math.max(0, Math.min((now - last) / 1000, 0.05)),
        still
      )
      last = now
      if (moving && now - started < 4200) frame = requestAnimationFrame(paint)
    }

    paint(last)
    return () => cancelAnimationFrame(frame)
  }, [color, dark, from, look, replay, seed, size, state])

  return (
    <canvas
      aria-hidden="true"
      ref={canvas}
      width={size}
      height={size}
      style={{ width: size, height: "auto" }}
    />
  )
}

export function AtomPicker() {
  const [look, setLook] = useState<AtomLook>("carbon")
  const [color, setColor] = useState<string>(ATOM_COLORS.blue)

  return (
    <div className={`${styles.surface} ${styles.picker}`}>
      <strong>New Atom</strong>
      <div className={styles.pickerPreview}>
        <AtomCanvas look={look} color={color} size={104} />
      </div>
      <p className={styles.pickerName}>Reviewie</p>
      <fieldset>
        <legend>Shape</legend>
        <div className={styles.shapeOptions}>
          {ATOM_LOOKS.map((shape) => (
            <label key={shape} className={styles.option}>
              <input
                type="radio"
                name="atom-demo-shape"
                aria-label={shape}
                checked={look === shape}
                onChange={() => setLook(shape)}
              />
              <AtomCanvas look={shape} color={color} size={34} />
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Color</legend>
        <div className={styles.colorOptions}>
          {Object.entries(ATOM_COLORS).map(([name, value]) => (
            <label key={name} className={styles.option}>
              <input
                type="radio"
                name="atom-demo-color"
                aria-label={name}
                checked={color === value}
                onChange={() => setColor(value)}
              />
              <span
                className={styles.swatch}
                style={{ backgroundColor: value }}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <p className={styles.pickerAgent}>
        <span>Agent</span> <strong>Claude Code</strong>
      </p>
    </div>
  )
}

export function AtomShapeGallery() {
  return (
    <ul className={styles.shapeStudy} aria-label="Atom avatar designs">
      {shapePalettes.flatMap((color, row) =>
        ATOM_LOOKS.map((shape) => (
          <li
            key={`${row}-${shape}`}
            aria-hidden={row > 0 || undefined}
            title={shape}
          >
            <AtomCanvas look={shape} color={color} size={62} seed={row * 13} />
            {row === 0 && (
              <span className={styles.visuallyHidden}>{shape}</span>
            )}
          </li>
        ))
      )}
    </ul>
  )
}

export function AtomPresenceGallery() {
  const stage = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [selection, setSelection] = useState<{
    state: AtomPresence
    from: AtomPresence
    replay: number
  }>({ state: "idle", from: "idle", replay: 0 })
  const touring = playing && visible && !reducedMotion

  useEffect(() => {
    const node = stage.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry?.isIntersecting ?? false)
      },
      { threshold: 0.35 }
    )
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePreference = () => setReducedMotion(preference.matches)
    updatePreference()
    preference.addEventListener("change", updatePreference)
    observer.observe(node)
    return () => {
      observer.disconnect()
      preference.removeEventListener("change", updatePreference)
    }
  }, [])

  useEffect(() => {
    if (!touring) return
    const timer = window.setTimeout(() => {
      setSelection(({ state, replay }) => ({
        state:
          presences[(presences.indexOf(state) + 1) % presences.length] ??
          "idle",
        from: state,
        replay: replay + 1,
      }))
    }, tourInterval)
    return () => window.clearTimeout(timer)
  }, [selection, touring])

  return (
    <div ref={stage} className={`${styles.board} ${styles.motionBoard}`}>
      {!reducedMotion && (
        <button
          type="button"
          className={styles.tourControl}
          aria-label={
            playing ? "Pause automatic states" : "Play automatic states"
          }
          onClick={() => setPlaying(!playing)}
        >
          <span
            className={playing ? styles.pauseGlyph : styles.playGlyph}
            aria-hidden="true"
          />
        </button>
      )}
      <div className={styles.motionDisplay}>
        <AtomCanvas
          look="carbon"
          color={ATOM_COLORS.blue}
          state={selection.state}
          from={selection.from}
          size={154}
          replay={selection.replay}
        />
      </div>
      <ul className={styles.motionControls} aria-label="Atom avatar states">
        {presences.map((state) => (
          <li key={state}>
            <button
              type="button"
              aria-pressed={state === selection.state}
              onClick={() => {
                setPlaying(false)
                setSelection(({ state: previous, replay }) => ({
                  state,
                  from: previous === state ? "idle" : previous,
                  replay: replay + 1,
                }))
              }}
            >
              <span>{presenceLabels[state]}</span>
              <span className={styles.motionTrack} aria-hidden="true">
                {state === selection.state && (
                  <span
                    key={selection.replay}
                    data-touring={touring || undefined}
                  />
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const reviewOptions = ["Open a fresh checkout", "Show an expiry notice"]

export function ReviewQuestion() {
  const [answer, setAnswer] = useState("")
  const [submitted, setSubmitted] = useState(false)

  return (
    <form
      className={`${styles.surface} ${styles.reviewQuestion}`}
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
      }}
    >
      <p className={styles.detail}>
        From <strong>Review PR #42</strong>
      </p>
      <fieldset>
        <legend>
          Which behavior should the reviewer verify for expired checkout links?
        </legend>
        {reviewOptions.map((option) => (
          <label key={option} className={styles.answer}>
            <input
              type="radio"
              name="review-answer"
              value={option}
              checked={answer === option}
              onChange={() => {
                setAnswer(option)
                setSubmitted(false)
              }}
            />
            {option}
          </label>
        ))}
      </fieldset>
      <div className={styles.questionActions}>
        <span role="status">
          {submitted ? "Answer selected in this demo." : ""}
        </span>
        <button type="submit" disabled={!answer || submitted}>
          Send answer
        </button>
      </div>
    </form>
  )
}
