import type { CSSProperties, ReactNode } from "react"
import styles from "./design-demos.module.css"

/** The fictional Juniper app's canvas tokens, as Theme lists them. */
export const juniperTokens = {
  paper: "#f7f5ef",
  ink: "#1d2a22",
  leaf: "#2f7d4f",
  muted: "#66706a",
  mist: "#e3eee5",
  card: "18px",
} as const

export type TokenName = keyof typeof juniperTokens
export type TokenValues = Record<TokenName, string>

export const dropPath = "M12 0C12 0 0 14 0 21a12 12 0 0 0 24 0C24 14 12 0 12 0Z"

export type ReminderPart = "card" | "drop" | "title" | "detail" | "done"

export const reminderParts: { id: ReminderPart; name: string }[] = [
  { id: "card", name: "Reminder" },
  { id: "drop", name: "Drop" },
  { id: "title", name: "Reminder title" },
  { id: "detail", name: "Reminder detail" },
  { id: "done", name: "Done" },
]

/** What the inspector can change on the reminder card. Colors name a token. */
export type ReminderModel = {
  width: number
  height: number
  radius: TokenName | number
  fill: TokenName
  title: string
  titleSize: number
  titleWeight: number
  detail: string
  detailColor: TokenName
  done: string
  doneFill: TokenName
}

export const defaultReminder: ReminderModel = {
  width: 342,
  height: 96,
  radius: "card",
  fill: "mist",
  title: "Water the fern",
  titleSize: 16,
  titleWeight: 600,
  detail: "Tomorrow, 8:00 · 250 ml",
  detailColor: "muted",
  done: "Done",
  doneFill: "leaf",
}

const px = (n: number) => `calc(${n} * var(--u))`

/** Where each child sits in the card, in design pixels, as the canvas stores it. */
export function reminderGeometry(model: ReminderModel) {
  const middle = model.height / 2
  return {
    drop: { left: 22, top: Math.round(middle - 16.5) },
    title: { left: 62, top: Math.round(middle - 22) },
    detail: { left: 62, top: Math.round(middle + 2) },
    done: { left: 244, top: Math.round(middle - 18) },
  }
}

type PartState = "hidden" | "draft" | "drafting" | "saved"

/**
 * The reminder card drawn from its model. Sizes are in design pixels and scale
 * with the container, so the card reads the same at any figure width.
 */
export function ReminderCard({
  model = defaultReminder,
  tokens = juniperTokens,
  parts,
  selected,
  style,
}: {
  model?: ReminderModel
  tokens?: TokenValues
  parts?: Partial<Record<ReminderPart, PartState>>
  selected?: ReminderPart | null
  style?: CSSProperties
}) {
  const state = (part: ReminderPart) => parts?.[part] ?? "saved"
  const at = reminderGeometry(model)
  const radius =
    typeof model.radius === "number" ? `${model.radius}px` : tokens[model.radius]
  const layer = (part: ReminderPart, css: CSSProperties, children: ReactNode) => {
    const current = state(part)
    if (current === "hidden") return null
    return (
      <span
        className={styles.layer}
        data-part={part}
        data-state={current}
        data-selected={selected === part || undefined}
        style={css}
      >
        {children}
      </span>
    )
  }

  return layer(
    "card",
    {
      position: "relative",
      display: "block",
      width: px(model.width),
      height: px(model.height),
      borderRadius: `calc(${parseFloat(radius)} * var(--u))`,
      background: tokens[model.fill],
      ...style,
    },
    <>
      {layer(
        "drop",
        { position: "absolute", left: px(at.drop.left), top: px(at.drop.top) },
        <svg
          viewBox="0 0 24 33"
          style={{ display: "block", width: px(24), height: px(33) }}
          aria-hidden="true"
        >
          <path d={dropPath} fill={tokens.leaf} />
        </svg>
      )}
      {layer(
        "title",
        {
          position: "absolute",
          left: px(at.title.left),
          top: px(at.title.top),
          color: tokens.ink,
          fontSize: px(model.titleSize),
          fontWeight: model.titleWeight,
          lineHeight: 1.25,
          whiteSpace: "nowrap",
        },
        model.title
      )}
      {layer(
        "detail",
        {
          position: "absolute",
          left: px(at.detail.left),
          top: px(at.detail.top),
          color: tokens[model.detailColor],
          fontSize: px(14),
          lineHeight: 1.3,
          whiteSpace: "nowrap",
        },
        model.detail
      )}
      {layer(
        "done",
        {
          position: "absolute",
          left: px(at.done.left),
          top: px(at.done.top),
          padding: `${px(8)} ${px(16)}`,
          borderRadius: px(999),
          background: tokens[model.doneFill],
          color: "#ffffff",
          fontSize: px(14),
          fontWeight: 600,
          lineHeight: 1.3,
          whiteSpace: "nowrap",
        },
        model.done
      )}
    </>
  )
}

/** Scales a design-pixel artboard of `width` to the width of its container. */
export function Artboard({
  width,
  label,
  children,
  className,
}: {
  width: number
  label?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`${styles.artboard} ${className ?? ""}`}>
      {label && (
        <span className={styles.artboardLabel} aria-hidden="true">
          {label}
        </span>
      )}
      <div
        className={styles.artboardScale}
        style={{ "--u": `calc(100cqw / ${width})` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  )
}

/** The Today screen, cropped to its upper part, with a slot where the reminder goes. */
export function TodayScreen({
  reminder,
  overlay,
  tokens = juniperTokens,
}: {
  reminder?: ReactNode
  overlay?: ReactNode
  tokens?: TokenValues
}) {
  return (
    <div
      className={styles.today}
      style={{ background: tokens.paper, color: tokens.ink }}
    >
      <p className={styles.todayGreeting}>Good morning, Sam</p>
      <p className={styles.todaySummary} style={{ color: tokens.muted }}>
        Two plants need water today.
      </p>
      <div className={styles.todayHero} style={{ background: tokens.leaf }}>
        <strong>Monstera</strong>
        <span>Living room</span>
      </div>
      <div className={styles.todaySlot}>{reminder}</div>
      <div className={styles.todayRow}>Fern · every 4 days</div>
      <div className={styles.todayRow}>Pothos · every 7 days</div>
      {overlay}
    </div>
  )
}
