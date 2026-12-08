"use client"

import {
  CheckmarkCircle02Icon,
  Comment01Icon,
  FigmaIcon,
  LockIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  cloneElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
} from "react"
import { StepControls } from "./atoms-team-demos"
import frame from "./atoms-visuals.module.css"
import team from "./atoms-team-demos.module.css"
import {
  Artboard,
  ReminderCard,
  TodayScreen,
  defaultReminder,
  dropPath,
  juniperTokens,
  reminderGeometry,
  reminderParts,
  type ReminderModel,
  type ReminderPart,
  type TokenName,
  type TokenValues,
} from "./design-canvas"
import styles from "./design-demos.module.css"

const canvasName = '"Juniper app"'

/* ------------------------------------------------------------------ */
/* An agent drafts on the open board                                   */
/* ------------------------------------------------------------------ */

type PartState = "hidden" | "draft" | "drafting" | "saved"
type Draft = Record<ReminderPart, PartState>

const hidden: Draft = {
  card: "hidden",
  drop: "hidden",
  title: "hidden",
  detail: "hidden",
  done: "hidden",
}

/** Where the agent's cursor rests for each step, as a share of the card. */
const cursorAt: Record<ReminderPart, [number, number]> = {
  card: [0.94, 0.9],
  drop: [0.12, 0.68],
  title: [0.42, 0.42],
  detail: [0.5, 0.72],
  done: [0.86, 0.66],
}

type PreviewStep = {
  caption: string
  command: string
  draft: Draft
  cursor: ReminderPart | null
}

const previewSteps: PreviewStep[] = [
  {
    caption:
      "You ask for a watering reminder. The agent reads the canvas and its tokens first.",
    command: `carbon canvas --canvas ${canvasName} read`,
    draft: hidden,
    cursor: null,
  },
  {
    caption:
      "It starts a preview with the card’s frame. The board locks for you and shows who is drafting.",
    command:
      "carbon canvas preview layer html page-screens --parent Today --markup '<div style=\"width:342px;height:96px;border-radius:var(--card);background:var(--mist)\"></div>'",
    draft: { ...hidden, card: "drafting" },
    cursor: "card",
  },
  {
    caption: "Each command adds one group. The new layer shimmers until it lands.",
    command:
      "carbon canvas preview layer html page-screens --parent q7m2x1 --markup '<svg viewBox=\"0 0 24 33\">…</svg>'",
    draft: { ...hidden, card: "draft", drop: "drafting" },
    cursor: "drop",
  },
  {
    caption: "Text stays text, so you can edit it later, and so can the next agent.",
    command:
      "carbon canvas preview layer html page-screens --parent q7m2x1 --file copy.html",
    draft: { ...hidden, card: "draft", drop: "draft", title: "drafting", detail: "drafting" },
    cursor: "title",
  },
  {
    caption: "The button goes in last, bound to the leaf token.",
    command:
      "carbon canvas preview layer html page-screens --parent q7m2x1 --file done.html",
    draft: { card: "draft", drop: "draft", title: "draft", detail: "draft", done: "drafting" },
    cursor: "done",
  },
  {
    caption:
      "Before it finishes, the agent screenshots its draft and checks spacing, contrast and clipping.",
    command: "carbon canvas preview screenshot q7m2x1",
    draft: { card: "draft", drop: "draft", title: "draft", detail: "draft", done: "draft" },
    cursor: null,
  },
  {
    caption: "The draft is still unsaved. Choose how the turn ends.",
    command: "",
    draft: { card: "draft", drop: "draft", title: "draft", detail: "draft", done: "draft" },
    cursor: null,
  },
]

type Ending = "saved" | "stopped" | null

export function AgentPreviewDemo() {
  const [step, setStep] = useState(0)
  const [ending, setEnding] = useState<Ending>(null)
  const log = useRef<HTMLOListElement>(null)
  const status = useRef<HTMLParagraphElement>(null)
  const current = previewSteps[step]!
  const last = step === previewSteps.length - 1
  const drafting = step > 0 && !ending
  const draft: Draft =
    ending === "saved"
      ? { card: "saved", drop: "saved", title: "saved", detail: "saved", done: "saved" }
      : ending === "stopped"
        ? hidden
        : current.draft
  const commands = previewSteps
    .slice(0, step + 1)
    .map((entry) => entry.command)
    .filter(Boolean)
  // Stopping the turn runs no command: Carbon drops the preview the turn left open.
  if (ending === "saved") commands.push("carbon canvas preview save")
  const cursor = current.cursor ? cursorAt[current.cursor] : null

  useEffect(() => {
    const node = log.current
    if (node) node.scrollTop = node.scrollHeight
  }, [step, ending])

  return (
    <div
      className={`${frame.board} ${team.stepBoard}`}
      role="group"
      aria-label="Example of an agent drafting a card on the open canvas"
    >
      <div className={styles.split}>
        <div className={styles.stage} data-locked={drafting || undefined}>
          <Artboard width={390} label="Today">
            <TodayScreen
              reminder={
                <div className={styles.cardWrap}>
                  <ReminderCard parts={draft} />
                  {drafting && cursor && (
                    <span
                      className={styles.agentCursor}
                      style={{ left: `${cursor[0] * 100}%`, top: `${cursor[1] * 100}%` }}
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 12 14" width="12" height="14">
                        <path d="M0 0L12 8L6.5 8.8L3.6 14Z" fill="currentColor" />
                      </svg>
                      <span>Claude</span>
                    </span>
                  )}
                </div>
              }
            />
          </Artboard>
        </div>
        <div className={styles.side}>
          <p
            ref={status}
            className={styles.lock}
            data-state={ending ?? (drafting ? "locked" : "open")}
            role="status"
            tabIndex={-1}
          >
            <HugeiconsIcon
              icon={ending === "saved" ? CheckmarkCircle02Icon : LockIcon}
              size={15}
              aria-hidden="true"
            />
            {ending === "saved"
              ? "Saved. The canvas is yours again, with the card on it."
              : ending === "stopped"
                ? "Turn stopped. The draft was dropped and nothing was saved."
                : drafting
                  ? "Claude is editing. The canvas unlocks when its edits are saved or dropped."
                  : "The canvas is open for editing."}
          </p>
          <section className={styles.terminal} aria-label="Commands the agent ran">
            <h3 className={team.paneTitle}>Agent’s commands</h3>
            <ol ref={log} tabIndex={0}>
              {commands.map((command, index) => (
                <li key={`${index}-${command}`}>
                  <code>{command}</code>
                </li>
              ))}
            </ol>
          </section>
          {last && !ending && (
            <div className={styles.choice}>
              <button
                type="button"
                className={`${team.button} ${team.primary}`}
                onClick={() => {
                  setEnding("saved")
                  status.current?.focus()
                }}
              >
                Agent saves
              </button>
              <button
                type="button"
                className={team.button}
                onClick={() => {
                  setEnding("stopped")
                  status.current?.focus()
                }}
              >
                Stop the turn
              </button>
            </div>
          )}
        </div>
      </div>
      <StepControls
        step={step}
        count={previewSteps.length}
        onStep={(next) => {
          setEnding(null)
          setStep(next)
        }}
      >
        {ending === "saved"
          ? "preview save commits every drafted layer together."
          : ending === "stopped"
            ? "A stopped turn can’t save its preview, so the board goes back to what you had."
            : current.caption}
      </StepControls>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Inspector and JSX export                                            */
/* ------------------------------------------------------------------ */

const ids: Record<ReminderPart | "label", string> = {
  card: "q7m2x1",
  drop: "b4k8w0",
  title: "t1n5r3",
  detail: "d9c2h6",
  done: "f3p7s4",
  label: "l6v1z8",
}

type Style = Record<string, string>

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())
const prop = (value: unknown) => "{" + JSON.stringify(value) + "}"

/** Carbon's Tailwind mode: simple values become arbitrary properties, the rest stay inline. */
function attributes(id: string, name: string, style: Style, withIds: boolean, tailwind: boolean) {
  const inline = { ...style }
  const classes: string[] = []
  if (tailwind)
    for (const [key, value] of Object.entries(style)) {
      if (/[\s"'[\]\\_]/.test(value) || value.includes("url(")) continue
      classes.push(`[${kebab(key)}:${value}]`)
      delete inline[key]
    }
  const named = withIds ? ` id=${prop(id)} data-name=${prop(name)}` : ""
  const className = classes.length ? ` className=${prop(classes.join(" "))}` : ""
  return named + className + ` style=${prop(inline)}`
}

const radiusValue = (model: ReminderModel) =>
  typeof model.radius === "number" ? `${model.radius}px` : `var(--${model.radius})`

/** The JSX `carbon canvas export-jsx` writes for the card, one entry per line. */
function exportLines(model: ReminderModel, withIds: boolean, tailwind: boolean) {
  const at = reminderGeometry(model)
  const attrs = (part: ReminderPart | "label", name: string, style: Style) =>
    attributes(ids[part], name, style, withIds, tailwind)
  const place = (part: Exclude<ReminderPart, "card">) => ({
    position: "absolute",
    left: `${at[part].left}px`,
    top: `${at[part].top}px`,
  })
  const lines: { part: ReminderPart | null; text: string }[] = [
    { part: null, text: "export default function CanvasDesign() {" },
    { part: null, text: "  return (" },
    {
      part: "card",
      text: `    <div${attrs("card", "Reminder", {
        position: "relative",
        width: `${model.width}px`,
        height: `${model.height}px`,
        borderRadius: radiusValue(model),
        background: `var(--${model.fill})`,
      })}>`,
    },
    {
      part: "drop",
      text: `      <svg${attrs("drop", "Drop", { ...place("drop"), width: "24px", height: "33px" })} viewBox={"0 0 24 33"}><path d=${prop(dropPath)} fill={"var(--leaf)"}></path></svg>`,
    },
    {
      part: "title",
      text: `      <span${attrs("title", "Reminder title", {
        ...place("title"),
        width: "max-content",
        color: "var(--ink)",
        fontSize: `${model.titleSize}px`,
        fontWeight: String(model.titleWeight),
      })}>${prop(model.title)}</span>`,
    },
    {
      part: "detail",
      text: `      <span${attrs("detail", "Reminder detail", {
        ...place("detail"),
        width: "max-content",
        color: `var(--${model.detailColor})`,
        fontSize: "14px",
      })}>${prop(model.detail)}</span>`,
    },
    {
      part: "done",
      text: `      <div${attrs("done", "Done", {
        ...place("done"),
        width: "fit-content",
        height: "fit-content",
        display: "flex",
        alignItems: "center",
        padding: "8px 16px",
        borderRadius: "999px",
        background: `var(--${model.doneFill})`,
      })}>`,
    },
    {
      part: "done",
      text: `        <span${attrs("label", "Done label", {
        width: "max-content",
        color: "#ffffff",
        fontSize: "14px",
        fontWeight: "600",
      })}>${prop(model.done)}</span>`,
    },
    { part: "done", text: "      </div>" },
    { part: "card", text: "    </div>" },
    { part: null, text: "  );" },
    { part: null, text: "}" },
  ]
  return lines
}

function Field({
  label,
  children,
}: {
  label: string
  children: ReactElement<{ "aria-label"?: string }>
}) {
  // Name the control by its label alone; a wrapping label would also read out a select's options.
  return (
    <div className={styles.field}>
      <span aria-hidden="true">{label}</span>
      {cloneElement(children, { "aria-label": label })}
    </div>
  )
}

function TokenSelect({
  value,
  options,
  onChange,
  "aria-label": ariaLabel,
}: {
  value: TokenName
  options: TokenName[]
  onChange: (value: TokenName) => void
  "aria-label"?: string
}) {
  return (
    <span className={styles.tokenField}>
      <span
        className={styles.swatch}
        style={{ background: juniperTokens[value] }}
        aria-hidden="true"
      />
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value as TokenName)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </span>
  )
}

const clamp = (value: number, min: number, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min

/** A number field that lets you type freely and clamps on blur or Enter. */
function NumberInput({
  value,
  min,
  max,
  onCommit,
  "aria-label": ariaLabel,
}: {
  value: number
  min: number
  max: number
  onCommit: (value: number) => void
  "aria-label"?: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft === null) return
    onCommit(clamp(Number(draft), min, max))
    setDraft(null)
  }
  return (
    <input
      aria-label={ariaLabel}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      value={draft ?? value}
      onChange={(event) => {
        const next = event.target.valueAsNumber
        // Arrow keys and the spinner produce in-range values; apply those at once.
        if (Number.isFinite(next) && next >= min && next <= max) {
          onCommit(next)
          setDraft(null)
        } else setDraft(event.target.value)
      }}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit()
      }}
    />
  )
}

export function InspectorExportDemo() {
  const [model, setModel] = useState<ReminderModel>(defaultReminder)
  const [selected, setSelected] = useState<ReminderPart>("card")
  const [withIds, setWithIds] = useState(true)
  const [tailwind, setTailwind] = useState(false)
  const set = (patch: Partial<ReminderModel>) => setModel((m) => ({ ...m, ...patch }))
  const at = reminderGeometry(model)
  const lines = exportLines(model, withIds, tailwind)
  const command = `carbon canvas export-jsx ${ids.card}${withIds ? "" : " --no-ids"}${tailwind ? " --tailwind" : ""}`

  return (
    <div
      className={`${frame.board} ${styles.inspectorBoard}`}
      role="group"
      aria-label="Example of the inspector and the JSX export"
    >
      <section className={styles.layersPane} aria-label="Layers">
        <h3 className={team.paneTitle}>Layers</h3>
        <ul className={styles.layerList}>
          {reminderParts.map((part) => (
            <li key={part.id}>
              <button
                type="button"
                aria-pressed={selected === part.id}
                data-depth={part.id === "card" ? 0 : 1}
                onClick={() => setSelected(part.id)}
              >
                {part.name}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.inspectorStage}>
        <Artboard width={390}>
          <div className={styles.cardStage}>
            <ReminderCard model={model} selected={selected} />
          </div>
        </Artboard>
      </div>

      <section className={styles.inspectorPane} aria-label="Inspector">
        <h3 className={team.paneTitle}>
          {reminderParts.find((part) => part.id === selected)!.name}
        </h3>
        {selected !== "card" && (
          <p className={styles.readout}>
            X {at[selected].left} · Y {at[selected].top}
          </p>
        )}
        {selected === "card" && (
          <>
            <Field label="Width">
              <NumberInput
                min={320}
                max={366}
                value={model.width}
                onCommit={(width) => set({ width })}
              />
            </Field>
            <Field label="Height">
              <NumberInput
                min={80}
                max={120}
                value={model.height}
                onCommit={(height) => set({ height })}
              />
            </Field>
            <Field label="Radius">
              <select
                value={String(model.radius)}
                onChange={(event) =>
                  set({
                    radius:
                      event.target.value === "card" ? "card" : Number(event.target.value),
                  })
                }
              >
                <option value="card">card token</option>
                <option value="0">0</option>
                <option value="8">8</option>
                <option value="12">12</option>
                <option value="24">24</option>
              </select>
            </Field>
            <Field label="Fill">
              <TokenSelect
                value={model.fill}
                options={["mist", "paper"]}
                onChange={(fill) => set({ fill })}
              />
            </Field>
          </>
        )}
        {selected === "drop" && (
          <>
            <div className={styles.field}>
              <span>Size</span>
              <span className={styles.value}>24 × 33</span>
            </div>
            <div className={styles.field}>
              <span>Fill</span>
              <span className={`${styles.value} ${styles.tokenField}`}>
                <span
                  className={styles.swatch}
                  style={{ background: juniperTokens.leaf }}
                  aria-hidden="true"
                />
                leaf
              </span>
            </div>
          </>
        )}
        {selected === "title" && (
          <>
            <Field label="Text">
              <input
                value={model.title}
                maxLength={22}
                onChange={(event) => set({ title: event.target.value })}
              />
            </Field>
            <Field label="Size">
              <NumberInput
                min={12}
                max={18}
                value={model.titleSize}
                onCommit={(titleSize) => set({ titleSize })}
              />
            </Field>
            <Field label="Weight">
              <select
                value={model.titleWeight}
                onChange={(event) => set({ titleWeight: Number(event.target.value) })}
              >
                <option value={400}>Regular</option>
                <option value={500}>Medium</option>
                <option value={600}>Semibold</option>
                <option value={700}>Bold</option>
              </select>
            </Field>
          </>
        )}
        {selected === "detail" && (
          <>
            <Field label="Text">
              <input
                value={model.detail}
                maxLength={26}
                onChange={(event) => set({ detail: event.target.value })}
              />
            </Field>
            <Field label="Color">
              <TokenSelect
                value={model.detailColor}
                options={["muted", "ink", "leaf"]}
                onChange={(detailColor) => set({ detailColor })}
              />
            </Field>
          </>
        )}
        {selected === "done" && (
          <>
            <Field label="Label">
              <input
                value={model.done}
                maxLength={8}
                onChange={(event) => set({ done: event.target.value })}
              />
            </Field>
            <Field label="Fill">
              <TokenSelect
                value={model.doneFill}
                options={["leaf", "ink"]}
                onChange={(doneFill) => set({ doneFill })}
              />
            </Field>
          </>
        )}
      </section>

      <section className={styles.exportPane} aria-label="Exported JSX">
        <div className={styles.exportHeader}>
          <code className={styles.commandLine}>{command}</code>
          <div className={styles.toggles}>
            <label>
              <input
                type="checkbox"
                checked={withIds}
                onChange={(event) => setWithIds(event.target.checked)}
              />
              IDs
            </label>
            <label>
              <input
                type="checkbox"
                checked={tailwind}
                onChange={(event) => setTailwind(event.target.checked)}
              />
              Tailwind
            </label>
          </div>
        </div>
        <pre className={styles.code} tabIndex={0} aria-label="data.jsx">
          {lines.map((line, index) => (
            <span
              key={index}
              data-highlight={(line.part !== null && line.part === selected) || undefined}
            >
              {line.text}
              {"\n"}
            </span>
          ))}
        </pre>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Tokens from DESIGN.md to code                                      */
/* ------------------------------------------------------------------ */

const leafChoices = [
  { name: "Green", value: "#2f7d4f" },
  { name: "Blue", value: "#2f62c4" },
  { name: "Clay", value: "#b0532c" },
]

export function TokenFlowDemo() {
  const [leaf, setLeaf] = useState(juniperTokens.leaf as string)
  const [card, setCard] = useState(18)
  const tokens: TokenValues = { ...juniperTokens, leaf, card: `${card}px` }
  const rows: { name: TokenName; kind: string }[] = [
    { name: "leaf", kind: "Color" },
    { name: "mist", kind: "Color" },
    { name: "ink", kind: "Color" },
    { name: "card", kind: "Radius" },
  ]

  return (
    <div
      className={`${frame.board} ${styles.tokenBoard}`}
      role="group"
      aria-label="Example of tokens flowing from DESIGN.md to code"
    >
      <div className={styles.tokenControls}>
        <fieldset>
          <legend>leaf</legend>
          <div className={styles.swatches}>
            {leafChoices.map((choice) => (
              <label key={choice.value} className={styles.swatchOption}>
                <input
                  type="radio"
                  name="leaf-token"
                  value={choice.value}
                  checked={leaf === choice.value}
                  onChange={() => setLeaf(choice.value)}
                />
                <span style={{ background: choice.value }} aria-hidden="true" />
                {choice.name}
              </label>
            ))}
          </div>
        </fieldset>
        <label className={styles.range}>
          <span>
            card <output>{card}px</output>
          </span>
          <input
            type="range"
            aria-label="Card radius"
            aria-valuetext={`${card} pixels`}
            min={0}
            max={28}
            step={2}
            value={card}
            onChange={(event) => setCard(event.target.valueAsNumber)}
          />
        </label>
      </div>

      <div className={styles.tokenFlow}>
        <figure className={styles.tokenPane}>
          <figcaption>DESIGN.md</figcaption>
          <pre>
            {`---
colors:
  leaf: "`}
            <mark>{leaf}</mark>
            {`"
  mist: "${juniperTokens.mist}"
  ink: "${juniperTokens.ink}"
rounded:
  card: `}
            <mark>{card}px</mark>
            {`
---`}
          </pre>
        </figure>
        <figure className={styles.tokenPane}>
          <figcaption>Theme</figcaption>
          <ul className={styles.themeList}>
            {rows.map((row) => (
              <li key={row.name}>
                {row.kind === "Color" ? (
                  <span
                    className={styles.swatch}
                    style={{ background: tokens[row.name] }}
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className={styles.radiusGlyph}
                    style={{ borderTopLeftRadius: Math.min(card, 14) }}
                    aria-hidden="true"
                  />
                )}
                <strong>{row.name}</strong>
                <span>{tokens[row.name]}</span>
              </li>
            ))}
          </ul>
        </figure>
        <figure className={styles.tokenPane}>
          <figcaption>Canvas</figcaption>
          <div className={styles.tokenCard}>
            <Artboard width={360}>
              <div className={styles.cardInset}>
                <ReminderCard tokens={tokens} />
              </div>
            </Artboard>
          </div>
        </figure>
        <figure className={styles.tokenPane}>
          <figcaption>export-jsx</figcaption>
          <pre>
            {`:root {
  --leaf: `}
            <mark>{leaf}</mark>
            {`;
  --mist: ${juniperTokens.mist};
  --card: `}
            <mark>{card}px</mark>
            {`;
}

<div data-name="Reminder" style={{
  borderRadius: "var(--card)",
  background: "var(--mist)" }}>`}
          </pre>
        </figure>
      </div>
      <p className={styles.footnote} role="status">
        The values change. The layers and the code keep pointing at <code>leaf</code> and{" "}
        <code>card</code>.
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Figma frame to editable layers                                      */
/* ------------------------------------------------------------------ */

type FigmaRow = {
  depth: number
  type: string
  name: string
  detail: string
  layer: string
  note: string
}

const figmaRows: FigmaRow[] = [
  {
    depth: 0,
    type: "FRAME",
    name: "Reminder",
    detail: "Auto layout → · gap 16 · fill color/mist",
    layer: "Frame",
    note: "flex row, gap 16px, fill bound to the color/mist token",
  },
  {
    depth: 1,
    type: "VECTOR",
    name: "Drop",
    detail: "Path · fill color/leaf",
    layer: "Vector",
    note: "same path, editable points",
  },
  {
    depth: 1,
    type: "FRAME",
    name: "Copy",
    detail: "Auto layout ↓ · W fill · H hug",
    layer: "Frame",
    note: "flex column, height stays hug",
  },
  {
    depth: 2,
    type: "TEXT",
    name: "Title",
    detail: "Water the fern",
    layer: "Text",
    note: "text and font kept",
  },
  {
    depth: 2,
    type: "TEXT",
    name: "Detail",
    detail: "Tomorrow, 8:00 · 250 ml · mixed styles",
    layer: "Text",
    note: "one style for the layer",
  },
  {
    depth: 1,
    type: "INSTANCE",
    name: "Button / Primary",
    detail: "Component instance · On tap → Plant",
    layer: "Frame",
    note: "an ordinary layer, without the interaction",
  },
]

const figmaWarnings = [
  "Fill-container sizing uses measured dimensions",
  "Mixed text styles use the layer style",
]

const figmaSteps = [
  "A frame in Figma, selected. Copy its link.",
  "An agent runs import-figma with the link. Your token stays with the Carbon server.",
  "Each node becomes a canvas layer. Instances become ordinary layers.",
  "The import reports what it couldn’t carry over. The rest is editable on the canvas.",
]

export function FigmaImportDemo() {
  const [step, setStep] = useState(0)
  const imported = step >= 2

  return (
    <div
      className={`${frame.board} ${team.stepBoard}`}
      role="group"
      aria-label="Example of a Figma frame imported as canvas layers"
    >
      <div className={styles.figmaGrid}>
        <section className={styles.figmaPane} aria-label="Figma frame">
          <h3 className={team.paneTitle}>
            <HugeiconsIcon icon={FigmaIcon} size={14} aria-hidden="true" /> Juniper · Figma
          </h3>
          <ol className={styles.nodeTree}>
            {figmaRows.map((row) => (
              <li key={row.name} style={{ "--depth": row.depth } as CSSProperties}>
                <span className={styles.nodeType}>{row.type}</span>
                <strong>{row.name}</strong>
                <span className={styles.nodeDetail}>{row.detail}</span>
              </li>
            ))}
          </ol>
          {step >= 1 && (
            <code className={styles.commandLine}>
              {`carbon canvas --canvas ${canvasName} import-figma page-screens "https://www.figma.com/design/Jn7…/Juniper?node-id=12-48"`}
            </code>
          )}
        </section>

        <section className={styles.figmaPane} aria-label="Canvas layers" data-empty={!imported || undefined}>
          <h3 className={team.paneTitle}>Canvas layers</h3>
          {imported ? (
            <ol className={styles.nodeTree}>
              {figmaRows.map((row, index) => (
                <li
                  key={row.name}
                  className={styles.mapped}
                  style={{ "--depth": row.depth, "--i": index } as CSSProperties}
                >
                  <span className={styles.nodeType} data-kind="canvas">
                    {row.layer}
                  </span>
                  <strong>{row.name}</strong>
                  <span className={styles.nodeDetail}>{row.note}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className={team.empty}>Nothing imported yet.</p>
          )}
          {step >= 3 && (
            <>
              <ul className={styles.warnings} aria-label="Warnings">
                {figmaWarnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
              <div className={styles.figmaResult}>
                <Artboard width={360}>
                  <div className={styles.cardInset}>
                    <ReminderCard />
                  </div>
                </Artboard>
              </div>
            </>
          )}
        </section>
      </div>
      <StepControls step={step} count={figmaSteps.length} onStep={setStep}>
        {figmaSteps[step]}
      </StepControls>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* A comment the agent works through                                   */
/* ------------------------------------------------------------------ */

type Message = { author: string; agent?: boolean; text: string }

type CommentStep = {
  caption: string
  command: string
  reminder: boolean
  status: "open" | "resolved"
  thread: Message[]
  chat: string | null
}

const question: Message = {
  author: "Maya",
  text: "Could Today show the next watering here?",
}
const reply: Message = {
  author: "Claude",
  agent: true,
  text: "Added a reminder card under the hero. It shows the next plant due and a Done button.",
}

const commentSteps: CommentStep[] = [
  {
    caption: "Maya leaves a comment pinned to the Today screen.",
    command: "",
    reminder: false,
    status: "open",
    thread: [question],
    chat: null,
  },
  {
    caption:
      "You send the thread to the canvas conversation. It goes with a snapshot of the page.",
    command: `carbon canvas --canvas ${canvasName} comment send next-watering`,
    reminder: false,
    status: "open",
    thread: [question],
    chat: "Thread next-watering (open) · snapshot of Screens",
  },
  {
    caption: "The agent lists what’s open, reads the thread, and builds the card.",
    command: `carbon canvas --canvas ${canvasName} comment list --status open`,
    reminder: true,
    status: "open",
    thread: [question],
    chat: "Thread next-watering (open) · snapshot of Screens",
  },
  {
    caption: "It replies in the thread. The reply carries its session, so you can find the work.",
    command: 'carbon canvas comment reply next-watering "Added a reminder card…"',
    reminder: true,
    status: "open",
    thread: [question, reply],
    chat: "Thread next-watering (open) · snapshot of Screens",
  },
  {
    caption: "Then it resolves the thread. Reopen it if the card isn’t right yet.",
    command: "carbon canvas comment resolve next-watering",
    reminder: true,
    status: "resolved",
    thread: [question, reply],
    chat: "Thread next-watering (open) · snapshot of Screens",
  },
]

export function CommentThreadDemo() {
  const [step, setStep] = useState(0)
  const [reopened, setReopened] = useState(false)
  const current = commentSteps[step]!
  const status = reopened ? "open" : current.status
  const commands = commentSteps
    .slice(0, step + 1)
    .map((entry) => entry.command)
    .filter(Boolean)

  return (
    <div
      className={`${frame.board} ${team.stepBoard}`}
      role="group"
      aria-label="Example of a canvas comment from open to resolved"
    >
      <div className={styles.split}>
        <div className={styles.stage}>
          <Artboard width={390} label="Today">
            <TodayScreen
              reminder={
                <div className={styles.cardWrap}>
                  {current.reminder && <ReminderCard />}
                  <span className={styles.pin} data-status={status} aria-hidden="true">
                    {status === "resolved" ? (
                      <HugeiconsIcon icon={CheckmarkCircle02Icon} size={14} />
                    ) : (
                      "1"
                    )}
                  </span>
                </div>
              }
            />
          </Artboard>
        </div>
        <div className={styles.side}>
          <section className={styles.thread} aria-label="Comment thread">
            <header>
              <HugeiconsIcon icon={Comment01Icon} size={14} aria-hidden="true" />
              <strong>next-watering</strong>
              <span className={styles.status} data-status={status}>
                {status === "open" ? "Open" : "Resolved"}
              </span>
            </header>
            <ol>
              {current.thread.map((message) => (
                <li key={message.author} data-agent={message.agent || undefined}>
                  <strong>
                    {message.author}
                    {message.agent && <span> · session 7c1e</span>}
                  </strong>
                  <p>{message.text}</p>
                </li>
              ))}
            </ol>
            {current.status === "resolved" && (
              <button
                type="button"
                className={team.button}
                onClick={() => setReopened(!reopened)}
              >
                {reopened ? "Resolve again" : "Reopen"}
              </button>
            )}
          </section>
          {current.chat && <p className={styles.chatNote}>{current.chat}</p>}
          <section className={styles.terminal} aria-label="Commands">
            <h3 className={team.paneTitle}>Commands</h3>
            <ol tabIndex={0}>
              {commands.length === 0 && <li className={team.empty}>None yet.</li>}
              {commands.map((command) => (
                <li key={command}>
                  <code>{command}</code>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      <StepControls
        step={step}
        count={commentSteps.length}
        onStep={(next) => {
          setReopened(false)
          setStep(next)
        }}
      >
        {reopened ? "Reopened. The thread is back on the open list for the next pass." : current.caption}
      </StepControls>
    </div>
  )
}
