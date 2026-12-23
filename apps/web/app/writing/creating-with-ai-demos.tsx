"use client"

import { useEffect, useId, useRef, useState } from "react"
import type { ReactNode } from "react"
import {
  ArrowDown01Icon,
  Copy01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import article from "./article.module.css"
import styles from "./creating-with-ai.module.css"
import { needs, pieces, type NeedId } from "./creating-with-ai-stack"
import { vocabularies } from "./creating-with-ai-vocabulary"

function CopyButton({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    []
  )

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus("copied")
    } catch {
      setStatus("failed")
    }
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus("idle"), 1800)
  }

  return (
    <>
      <button
        type="button"
        className={styles.copy}
        onClick={copy}
        aria-label={`Copy ${label}`}
      >
        <HugeiconsIcon
          icon={status === "copied" ? Tick02Icon : Copy01Icon}
          size={16}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </button>
      <span className={article.srOnly} role="status">
        {status === "copied" && "Copied"}
        {status === "failed" && "Couldn’t copy. Select the text instead."}
      </span>
    </>
  )
}

export function Command({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.command}>
      <span className={styles.commandLabel}>{label}</span>
      <div className={styles.commandRow}>
        <pre tabIndex={0} aria-label={`${label} command`}>
          <code>{value}</code>
        </pre>
        <CopyButton value={value} label={`${label} command`} />
      </div>
    </div>
  )
}

export function Prompt({
  children,
  label,
  note,
}: {
  children: string
  label: string
  note?: ReactNode
}) {
  return (
    <figure className={styles.prompt}>
      <div className={styles.promptBubble}>
        <p>{children}</p>
        <CopyButton value={children} label={label} />
      </div>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  )
}

export function VocabularyPicker() {
  const [selected, setSelected] = useState<string>(vocabularies[0].id)

  return (
    <div className={article.lab}>
      <div className={article.labBody}>
        <p className={article.prompt}>Show me words for…</p>
        <div className={article.choiceRow} role="group" aria-label="Subject">
          {vocabularies.map(({ id, label }) => (
            <button
              type="button"
              key={id}
              aria-pressed={selected === id}
              className={selected === id ? article.choiceSelected : ""}
              onClick={() => setSelected(id)}
            >
              {label}
            </button>
          ))}
        </div>
        {vocabularies.map((vocabulary) => (
          <div
            key={vocabulary.id}
            className={styles.vocabulary}
            data-active={selected === vocabulary.id}
          >
            <h3 className={article.srOnly}>{vocabulary.label} words</h3>
            <dl className={styles.words}>
              {vocabulary.words.map(([word, meaning]) => (
                <div key={word}>
                  <dt>{word}</dt>
                  <dd>{meaning}</dd>
                </div>
              ))}
            </dl>
            <p className={styles.wording}>
              <span>Without the words</span>
              {vocabulary.before}
            </p>
            <p className={styles.wording}>
              <span>With them</span>
            </p>
            <Prompt label={`${vocabulary.label} example prompt`}>
              {vocabulary.after}
            </Prompt>
          </div>
        ))}
      </div>
    </div>
  )
}

const fields = [
  {
    id: "idea",
    label: "What are you making?",
    placeholder: "a website for swapping houseplants",
  },
  {
    id: "audience",
    label: "Who is it for?",
    placeholder: "people in the same neighborhood",
  },
  {
    id: "job",
    label: "What should they be able to do first?",
    placeholder: "post a plant and arrange a swap",
  },
  {
    id: "look",
    label: "How should it look and feel?",
    placeholder: "calm, lots of photos, like a good seed catalog",
  },
  {
    id: "later",
    label: "What can wait?",
    placeholder: "payments, chat and a mobile app",
  },
] as const

type FieldId = (typeof fields)[number]["id"]

const emptyBrief: Record<FieldId, string> = {
  idea: "",
  audience: "",
  job: "",
  look: "",
  later: "",
}

function buildPrompt(brief: Record<FieldId, string>) {
  const text = (id: FieldId, fallback: string) =>
    brief[id].trim().replace(/[.\s]+$/, "") || `[${fallback}]`

  return [
    `I want to make ${text("idea", "your idea")} for ${text("audience", "who it’s for")}.`,
    `The first version has one job: ${text("job", "the first thing people can do")}.`,
    `Look and feel: ${text("look", "a few words, plus a reference")}. If I attached a reference, tell me what makes it work before you use it.`,
    `Leave these out for now: ${text("later", "what can wait")}.`,
    "Before you build anything, ask me the questions you need answered. Then write a short plan in plain words, and explain any service you suggest.",
    "Start with a demo page that uses sample data and shows three different layouts. I’ll pick one before you connect a database or accounts.",
    "When it runs, open it and try the main job yourself on desktop and mobile. Tell me what you checked and what you couldn’t check.",
  ].join("\n\n")
}

export function PromptBuilder() {
  const [brief, setBrief] = useState(emptyBrief)
  const id = useId()
  const prompt = buildPrompt(brief)

  return (
    <div className={article.lab}>
      <div className={article.labBody}>
        <div className={styles.fields}>
          {fields.map((field) => (
            <label key={field.id} htmlFor={`${id}-${field.id}`}>
              {field.label}
              <input
                id={`${id}-${field.id}`}
                type="text"
                autoComplete="off"
                maxLength={240}
                placeholder={field.placeholder}
                value={brief[field.id]}
                onChange={(event) =>
                  setBrief((current) => ({
                    ...current,
                    [field.id]: event.target.value,
                  }))
                }
              />
            </label>
          ))}
        </div>
        <div className={styles.result}>
          <div className={styles.resultHeading}>
            <h3>Your first prompt</h3>
            <CopyButton value={prompt} label="your first prompt" />
          </div>
          <p>{prompt}</p>
        </div>
      </div>
    </div>
  )
}

const plants = ["Fern", "Monstera", "Basil"]

type PlantState = "dry" | "watering" | "done"

const dryPlants: PlantState[] = plants.map(() => "dry")

export function AliveDemo() {
  const [alive, setAlive] = useState(false)
  const [states, setStates] = useState(dryPlants)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  function clearTimers() {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  useEffect(() => clearTimers, [])

  function setPlant(index: number, state: PlantState) {
    setStates((current) =>
      current.map((value, position) => (position === index ? state : value))
    )
  }

  function water(index: number) {
    if (states[index] !== "dry") return
    setPlant(index, "watering")
    timers.current.push(setTimeout(() => setPlant(index, "done"), 1100))
  }

  function choose(next: boolean) {
    clearTimers()
    setStates(dryPlants)
    setAlive(next)
  }

  const finished = plants.filter((_, index) => states[index] === "done")

  return (
    <div className={article.lab}>
      <div className={article.labBody}>
        <div className={article.choiceRow} role="group" aria-label="Version">
          <button
            type="button"
            aria-pressed={!alive}
            className={alive ? "" : article.choiceSelected}
            onClick={() => choose(false)}
          >
            It works
          </button>
          <button
            type="button"
            aria-pressed={alive}
            className={alive ? article.choiceSelected : ""}
            onClick={() => choose(true)}
          >
            It feels alive
          </button>
        </div>
        <ul className={styles.plants} data-alive={alive}>
          {plants.map((plant, index) => {
            const state = states[index]
            return (
              <li key={plant} data-state={state}>
                <span className={styles.plantIcon} aria-hidden="true">
                  <HugeiconsIcon
                    icon={Tick02Icon}
                    size={16}
                    strokeWidth={2.2}
                  />
                </span>
                <span className={styles.plantCopy}>
                  <strong>{plant}</strong>
                  <small key={state === "done" ? "done" : "dry"}>
                    {state === "done" ? "Watered just now" : "Needs water"}
                  </small>
                </span>
                {alive && state === "done" ? (
                  <button
                    type="button"
                    className={styles.undo}
                    aria-label={`Undo watering ${plant}`}
                    onClick={() => setPlant(index, "dry")}
                  >
                    Undo
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label={`Water ${plant}`}
                    aria-disabled={state !== "dry"}
                    onClick={() => water(index)}
                  >
                    {alive && state === "watering" ? "Watering…" : "Water"}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
        <p className={styles.demoNote}>
          Both versions take 1.1 seconds to save. Only one tells you.
        </p>
        <span className={article.srOnly} role="status">
          {finished.length > 0 && `Watered: ${finished.join(", ")}`}
        </span>
      </div>
    </div>
  )
}

export function StackMap() {
  const [selected, setSelected] = useState<NeedId[]>(["remember"])

  function toggle(id: NeedId) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    )
  }

  const isNeeded = (piece: (typeof pieces)[number]) =>
    piece.neededFor === "always" ||
    piece.neededFor.some((need) => selected.includes(need))
  const count = pieces.filter(isNeeded).length

  return (
    <div className={article.lab}>
      <div className={article.labBody}>
        <p className={article.prompt}>My app needs to…</p>
        <div className={article.selectGrid} role="group" aria-label="App needs">
          {needs.map((need) => {
            const active = selected.includes(need.id)
            return (
              <button
                type="button"
                key={need.id}
                aria-pressed={active}
                className={active ? article.selectedChoice : ""}
                onClick={() => toggle(need.id)}
              >
                <span aria-hidden="true">{active ? "✓" : "+"}</span>
                {need.label}
              </button>
            )
          })}
        </div>
        <p className={styles.count} role="status">
          You need {count} of these {pieces.length} pieces. Open one to see your
          options.
        </p>
        <div className={styles.pieces}>
          {pieces.map((piece) => {
            const needed = isNeeded(piece)
            return (
              <details key={piece.name} data-needed={needed}>
                <summary>
                  <span className={styles.pieceName}>
                    {piece.name}
                    <small>{piece.summary}</small>
                  </span>
                  <span className={styles.badge}>
                    {needed ? "Needed" : "Not yet"}
                  </span>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={18}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </summary>
                <div className={styles.pieceBody}>
                  <ul>
                    {piece.options.map((option) => (
                      <li key={option.name}>
                        <a href={option.href}>{option.name}</a>. {option.detail}
                      </li>
                    ))}
                  </ul>
                  {piece.carbon && (
                    <p>
                      <strong>In Carbon:</strong> {piece.carbon}
                    </p>
                  )}
                  <Prompt label={`${piece.name} prompt`}>{piece.prompt}</Prompt>
                </div>
              </details>
            )
          })}
        </div>
      </div>
    </div>
  )
}
