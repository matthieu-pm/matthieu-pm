"use client"

import { useEffect, useRef } from "react"
import styles from "./page.module.css"

const gazeRadius = 160

export function BotAvatar() {
  const eyesRef = useRef<SVGGElement>(null)

  useEffect(() => {
    const eyes = eyesRef.current
    const avatar = eyes?.ownerSVGElement
    if (!eyes || !avatar) return

    let pointer: { x: number; y: number } | null = null

    const reset = () => {
      pointer = null
      eyes.style.removeProperty("--gaze")
    }

    const update = () => {
      if (!pointer) return
      const { left, top } = avatar.getBoundingClientRect()
      const dx = pointer.x - (left + 22)
      const dy = pointer.y - (top + 27)
      const distance = Math.hypot(dx, dy)
      if (distance >= gazeRadius) {
        eyes.style.removeProperty("--gaze")
        return
      }

      const falloff = Math.min(1, (gazeRadius - distance) / 40)
      const scale = falloff / Math.max(24, distance)
      const x = Math.round(dx * scale * 4)
      const y = Math.round(dy * scale * 3)
      eyes.style.setProperty("--gaze", `translate(${x}px, ${y}px)`)
    }

    const track = (event: PointerEvent) => {
      if (event.pointerType === "touch") return reset()
      pointer = { x: event.clientX, y: event.clientY }
      update()
    }

    const controller = new AbortController()
    const { signal } = controller
    window.addEventListener("pointermove", track, { signal })
    window.addEventListener("scroll", update, { signal })
    window.addEventListener("resize", update, { signal })
    window.addEventListener("blur", reset, { signal })
    document.documentElement.addEventListener("pointerleave", reset, { signal })
    return () => controller.abort()
  }, [])

  return (
    <svg
      className={styles.avatar}
      width="44"
      height="44"
      viewBox="0 0 44 44"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M1 22V10h2V7h3V4h5V1h22v3h5v3h3v3h2v12h-3V11h-3V7h-5V4H12v3H7v4H4v11Z"
      />
      <path fill="#777" d="M2 19h2v16H2v-2H0V21h2zm38 0h2v2h2v12h-2v2h-2z" />
      <path fill="currentColor" d="M7 11h30v2h2v26h-2v2H7v-2H5V13h2Z" />
      <rect x="8" y="15" width="28" height="22" fill="#050505" />
      <g ref={eyesRef} className={styles.eyes} fill="#fff">
        <rect x="15" y="23" width="4" height="8" />
        <rect x="25" y="23" width="4" height="8" />
      </g>
    </svg>
  )
}
