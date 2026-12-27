"use client"

import { useState } from "react"

import { CaretRightGlyph18 } from "@/components/icons/CaretRightGlyph18"

import styles from "./page.module.css"

function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly T[]
  value: T
  onChange: (choice: T) => void
}) {
  return (
    <div role="group" aria-label={label} className={styles.choices}>
      {options.map((choice) => (
        <button
          key={choice}
          type="button"
          aria-pressed={value === choice}
          onClick={() => onChange(choice)}
        >
          {choice}
        </button>
      ))}
    </div>
  )
}

function Snippet({
  text,
  link,
  prompt,
}: {
  text: string
  link?: string
  prompt?: boolean
}) {
  const [status, setStatus] = useState("copy")
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus("copied")
    } catch {
      setStatus("select text to copy")
    }
    setTimeout(() => setStatus("copy"), 2200)
  }

  const [before, after] = link ? text.split(link) : [text]
  return (
    <div className={styles.snippet} data-prompt={prompt}>
      <pre>
        <code>
          {before}
          {link && <a href={link}>{link}</a>}
          {after}
        </code>
      </pre>
      <button type="button" onClick={copy} aria-live="polite">
        {status}
      </button>
    </div>
  )
}

export function Setup({ repo }: { repo: string }) {
  const [mode, setMode] = useState<"agent" | "terminal">("agent")
  const terminal = `npm install -g @carbonhq_/handoff-sdk
handoff --help`
  return (
    <div className={styles.setup}>
      <Choices
        label="Setup method"
        options={["agent", "terminal"]}
        value={mode}
        onChange={setMode}
      />
      <Snippet
        key={mode}
        prompt={mode === "agent"}
        link={mode === "agent" ? repo : undefined}
        text={
          mode === "agent"
            ? `Install the Handoff CLI from ${repo} and show me how to move a task.`
            : terminal
        }
      />
      {mode === "terminal" && (
        <p className={styles.caption}>
          runs on macOS, Linux and Windows with Node 24+ and Git. sending also
          needs OpenSSL 3+. run{" "}
          <code>handoff integrate codex carbon claude</code> in a project to add
          agent commands.
        </p>
      )}
    </div>
  )
}

const stages = ["total", "capture", "transfer", "restore", "prompt"] as const
const trials = [
  {
    files: "3",
    edit: "none",
    total: 78,
    capture: 42,
    transfer: 9,
    restore: 27,
    prompt: 0.17,
  },
  {
    files: "250",
    edit: "128 KiB",
    total: 134,
    capture: 62,
    transfer: 9,
    restore: 61,
    prompt: 0.62,
  },
  {
    files: "2,000",
    edit: "1 MiB",
    total: 375,
    capture: 204,
    transfer: 18,
    restore: 155,
    prompt: 3,
  },
]

export function Benchmarks() {
  const [stage, setStage] = useState<(typeof stages)[number]>("total")
  const max = Math.max(...trials.map((trial) => trial[stage]))
  return (
    <div>
      <Choices
        label="Benchmark stage"
        options={stages}
        value={stage}
        onChange={setStage}
      />
      <table className={styles.chart} aria-live="polite">
        <thead>
          <tr>
            <th scope="col">files</th>
            <th scope="col">binary edit</th>
            <th scope="col">{stage}</th>
            <th scope="col">median</th>
          </tr>
        </thead>
        <tbody>
          {trials.map((trial) => (
            <tr key={trial.files}>
              <th scope="row">{trial.files}</th>
              <td>{trial.edit}</td>
              <td>
                <div className={styles.track}>
                  <div style={{ width: `${(100 * trial[stage]) / max}%` }} />
                </div>
              </td>
              <td>{trial[stage] < 1 ? "<1" : trial[stage]} ms</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.caption}>
        seven runs per size on an Apple M5. local TLS transfer, shared Git base.
        each median is independent. excludes model time.
      </p>
    </div>
  )
}

const steps = {
  capture: {
    text: "run in the source checkout after the agent finishes its turn. review the selected conversation and changes before sending.",
    code: "handoff capture retry.handoff\nhandoff inspect retry.handoff\nhandoff prompt retry.handoff",
    left: "retry.js",
    right: "retry.handoff",
    position: 5,
  },
  send: {
    text: "start the sender on a shared network. keep it running and share the one-use pairing code privately.",
    code: "handoff send retry.handoff",
    left: "retry.handoff",
    right: "receiver",
    position: 35,
  },
  receive: {
    text: "run in a trusted clone containing the shared base on the second machine. paste the code when prompted and review the archive.",
    code: "handoff receive --output ../retry.handoff\nhandoff inspect ../retry.handoff",
    left: "source",
    right: "receiver",
    position: 65,
  },
  resume: {
    text: "run in the same clone. review the task and access level before approving a new Codex session. use --agent claude for Claude Code.",
    code: "handoff resume ../retry.handoff --to ../retry --agent codex",
    left: "retry.handoff",
    right: "../retry",
    position: 95,
  },
  return: {
    text: "run in ../retry when the work is done. keep the original archive on both machines.",
    code: "handoff return ../result.handoff --original ../retry.handoff\nhandoff send ../result.handoff",
    left: "source",
    right: "result.handoff",
    position: 65,
  },
  apply: {
    text: "run in the source checkout. preview the merge, then apply it to your working files. your HEAD and staging area stay unchanged.",
    code: "handoff receive --output result.handoff\nhandoff apply result.handoff --original retry.handoff --check\nhandoff apply result.handoff --original retry.handoff",
    left: "retry.js",
    right: "result.handoff",
    position: 5,
  },
}
const stepNames = [
  "capture",
  "send",
  "receive",
  "resume",
  "return",
  "apply",
] as const

export function Transfer() {
  const [step, setStep] = useState<keyof typeof steps>("capture")
  const { text, code, left, right, position } = steps[step]
  const retries = (
    <>
      <span>
        staged <b>3</b>
      </span>
      <span>
        on disk <b>4</b>
      </span>
    </>
  )
  return (
    <div>
      <Choices
        label="Transfer step"
        options={stepNames}
        value={step}
        onChange={setStep}
      />
      <div aria-live="polite">
        <p className={styles.instruction}>
          <CaretRightGlyph18 aria-hidden="true" width={10} height={10} /> {text}
        </p>
        <div className={styles.diagram} aria-hidden="true">
          <div className={styles.machine}>
            <div>{retries}</div>
            {left}
          </div>
          <div className={styles.wire}>
            <div style={{ left: `${position}%` }} />
          </div>
          <div className={styles.machine}>
            <div>{step === "send" ? "waiting…" : retries}</div>
            {right}
          </div>
        </div>
        <Snippet key={step} text={code} />
      </div>
    </div>
  )
}
