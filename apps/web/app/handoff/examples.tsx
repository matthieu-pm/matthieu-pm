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
  const terminal = `export PATH="$HOME/.blood/bin:$PATH"
git clone ${repo} && cd handoffSDK &&
pnpm install --frozen-lockfile &&
pnpm build && pnpm demo &&
export HANDOFF_CLI="$PWD/dist/cli.js" &&
handoff() { node "$HANDOFF_CLI" "$@"; }`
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
        link={repo}
        text={
          mode === "agent" ? `Build ${repo} and run its local demo.` : terminal
        }
      />
      {mode === "terminal" && (
        <p className={styles.caption}>
          requires Node 24, pnpm 12, Git and{" "}
          <a href="https://github.com/anomalyco/blood/releases/tag/v0.0.19">
            Blood 0.0.19
          </a>
          . sending also needs OpenSSL 3+. tested on Apple Silicon macOS.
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
    total: 598,
    capture: 407,
    transfer: 15,
    restore: 156,
    prompt: 2,
  },
  {
    files: "250",
    edit: "128 KiB",
    total: 678,
    capture: 445,
    transfer: 16,
    restore: 206,
    prompt: 2,
  },
  {
    files: "2,000",
    edit: "1 MiB",
    total: 1029,
    capture: 620,
    transfer: 26,
    restore: 354,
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
              <td>{trial[stage].toLocaleString("en-US")} ms</td>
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
  },
  send: {
    text: "start the sender on a shared network. keep it running and share the one-use pairing code privately.",
    code: "handoff send retry.handoff",
    left: "retry.handoff",
    right: "receiver",
  },
  receive: {
    text: "run in an empty directory on the second machine. paste the code when prompted and review the archive.",
    code: "handoff receive --output retry.handoff\nhandoff inspect retry.handoff",
    left: "source",
    right: "receiver",
  },
  resume: {
    text: "replace the seed path with a trusted clone containing the shared base. review the prompt before approving a new Codex session.",
    code: "handoff resume retry.handoff --seed /path/to/clone --to ./retry --agent codex",
    left: "retry.handoff",
    right: "./retry",
  },
}
const stepNames = ["capture", "send", "receive", "resume"] as const

export function Transfer() {
  const [step, setStep] = useState<keyof typeof steps>("capture")
  const { text, code, left, right } = steps[step]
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
            <div style={{ left: `${stepNames.indexOf(step) * 30 + 5}%` }} />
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
