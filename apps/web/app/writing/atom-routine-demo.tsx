"use client"

import {
  ArrowRight01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  GitBranchIcon,
  GitPullRequestIcon,
  PlayIcon,
  Task01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useCallback, useEffect, useRef, useState } from "react"
import { AtomCanvas } from "./atoms-demos"
import frame from "./atoms-visuals.module.css"
import styles from "./atom-routine-demo.module.css"

type Phase = "ready" | "scheduled" | "checking" | "review"

const nextPhase = {
  scheduled: { phase: "checking", delay: 1100 },
  checking: { phase: "review", delay: 1450 },
} satisfies Partial<Record<Phase, { phase: Phase; delay: number }>>

export function AtomRoutineDemo() {
  const board = useRef<HTMLDivElement>(null)
  const played = useRef(false)
  const [run, setRun] = useState<{ phase: Phase; id: number }>({
    phase: "ready",
    id: 0,
  })

  const start = useCallback(() => {
    played.current = true
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    setRun(({ id }) => ({
      phase: reduced ? "review" : "scheduled",
      id: id + 1,
    }))
  }, [])

  useEffect(() => {
    const element = board.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || played.current) return
        observer.disconnect()
        start()
      },
      { threshold: 0.35 }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [start])

  useEffect(() => {
    const { phase } = run
    if (phase !== "scheduled" && phase !== "checking") return
    const next = nextPhase[phase]
    const timer = window.setTimeout(
      () => setRun(({ id }) => ({ phase: next.phase, id })),
      next.delay
    )
    return () => window.clearTimeout(timer)
  }, [run])

  const { phase, id } = run
  const ran = phase !== "ready"
  const checking = phase === "checking"
  const reviewing = phase === "review"

  return (
    <div
      ref={board}
      className={`${frame.board} ${styles.board}`}
      aria-label="Example Carbon routine"
    >
      <header className={styles.bar}>
        <div className={styles.label}>
          <HugeiconsIcon icon={Clock01Icon} size={16} aria-hidden="true" />
          <strong>Check for new revisions</strong>
        </div>
        <button type="button" className={styles.run} onClick={start}>
          <HugeiconsIcon icon={PlayIcon} size={14} aria-hidden="true" />
          Run now
        </button>
      </header>

      <div className={styles.columns}>
        <div className={styles.column}>
          <div className={styles.group}>
            <strong>Schedule</strong>
            <ul className={styles.rows}>
              <li>
                <HugeiconsIcon
                  icon={Calendar03Icon}
                  size={15}
                  aria-hidden="true"
                />
                Daily at 8:00 AM
              </li>
              <li>
                <HugeiconsIcon
                  icon={Calendar03Icon}
                  size={15}
                  aria-hidden="true"
                />
                Weekdays at 9:00 AM
              </li>
              <li data-selected>
                <HugeiconsIcon
                  icon={Clock01Icon}
                  size={15}
                  aria-hidden="true"
                />
                Every 30 minutes
                <HugeiconsIcon
                  className={styles.mark}
                  icon={Tick02Icon}
                  size={15}
                  aria-hidden="true"
                />
              </li>
            </ul>
          </div>
          <div
            className={`${styles.group} ${styles.signal}`}
            data-active={phase === "scheduled" || undefined}
          >
            <div className={styles.label}>
              <HugeiconsIcon icon={Clock01Icon} size={17} aria-hidden="true" />
              <div>
                <strong>{ran ? "Schedule fired" : "Next run"}</strong>
                <time dateTime="09:30">9:30 AM</time>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.column}>
          <div className={styles.group}>
            <strong>When a check changes</strong>
            <ul className={styles.rows}>
              <li data-selected>
                <HugeiconsIcon
                  icon={GitPullRequestIcon}
                  size={15}
                  aria-hidden="true"
                />
                Pull request revision
              </li>
              <li>
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  size={15}
                  aria-hidden="true"
                />
                Build status
              </li>
              <li>
                <HugeiconsIcon icon={Task01Icon} size={15} aria-hidden="true" />
                Open issues
              </li>
            </ul>
          </div>
          <div
            className={`${styles.group} ${styles.signal}`}
            data-active={checking || undefined}
          >
            <div className={styles.label}>
              <HugeiconsIcon
                icon={GitBranchIcon}
                size={17}
                aria-hidden="true"
              />
              <strong>PR #42</strong>
            </div>
            <div className={styles.revisions}>
              <code>b4d12f7</code>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={12}
                aria-hidden="true"
              />
              <code data-changed={reviewing || undefined}>
                {reviewing ? "d7ae901" : "·······"}
              </code>
            </div>
            <span className={styles.detail}>
              {reviewing
                ? "Revision changed"
                : checking
                  ? "Comparing revisions…"
                  : "Waiting for next check"}
            </span>
          </div>
        </div>

        <div className={styles.column}>
          <div className={styles.group}>
            <div className={styles.profile}>
              <AtomCanvas
                look="carbon"
                color="#286dff"
                size={38}
                state={reviewing ? "working" : "idle"}
                replay={reviewing ? id : 0}
              />
              <strong>Reviewie</strong>
            </div>
            <div className={styles.activity}>
              <strong>Check for new revisions</strong>
              <span className={styles.detail}>
                Every 30 min · when the check changes
              </span>
              <span className={styles.detail}>
                {reviewing
                  ? "Last: Sent"
                  : checking
                    ? "Checking…"
                    : "Last: No change"}
              </span>
            </div>
          </div>
          <div
            className={`${styles.group} ${styles.signal} ${styles.task}`}
            data-active={reviewing || undefined}
          >
            <div className={styles.label} role="status">
              <HugeiconsIcon icon={Task01Icon} size={17} aria-hidden="true" />
              <div
                key={reviewing ? id : 0}
                data-arrived={reviewing || undefined}
              >
                <strong>
                  {reviewing ? "Review PR #42" : "Waiting for a new revision"}
                </strong>
                {reviewing && (
                  <span className={styles.detail}>Task started · PR open</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
