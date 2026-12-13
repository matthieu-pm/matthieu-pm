"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowDown01Icon,
  ArrowUp02Icon,
  FolderOpenIcon,
  GitBranchIcon,
  ServerStack01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"
import { agents } from "./agents"
import styles from "./setup.module.css"

type Agent = keyof typeof agents
const names = Object.keys(agents) as Agent[]
const steps = [
  [
    "Set up your agents",
    "Choose which agents you’d like to use in Carbon.",
    "Continue",
  ],
  ["Choose an agent", "You can switch agents with each new task.", "Continue"],
  ["Attach a project", "", "Attach project"],
  [
    "Set up a server",
    "Run tasks on another machine over SSH, or skip this step to work locally.",
    "Connect",
  ],
  ["New Task", "", ""],
] as const

export function Setup() {
  const [run, setRun] = useState(0)
  return (
    <Walkthrough key={run} replay={() => setRun(run + 1)} replayed={run > 0} />
  )
}

function Walkthrough({
  replay,
  replayed,
}: {
  replay: () => void
  replayed: boolean
}) {
  const [step, setStep] = useState(0)
  const [ready, setReady] = useState<Agent[]>(["Claude Code", "Codex"])
  const [agent, setAgent] = useState<Agent>("Codex")
  const [repo, setRepo] = useState<string | null>("atlas")
  const [folder, setFolder] = useState("~/Projects/atlas")
  const [host, setHost] = useState("dev@studio.local")
  const [machine, setMachine] = useState("This Mac")
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState("")
  const title = useRef<HTMLDivElement>(null)
  const composer = useRef<HTMLTextAreaElement>(null)
  const touched = useRef(replayed)
  const project =
    repo ?? folder.trim().split(/[\\/]/).filter(Boolean).at(-1) ?? ""
  const [heading, description, action] = steps[step]!
  const invalidHost = !/^([\w.-]+@)?[\w.-]+(:\d+)?$/.test(host.trim())
  const invalid = (step === 2 && !project) || (step === 3 && invalidHost)
  const question = `What should we build in ${project}?`

  useLayoutEffect(() => {
    if (!touched.current) return
    const target = step === 4 ? composer.current : title.current
    target?.focus({ preventScroll: true })
  }, [step])

  function go(next: number) {
    touched.current = true
    setSent("")
    setStep(next)
  }

  function submit() {
    if (invalid) return
    if (step === 4) {
      if (draft.trim()) {
        setSent(draft.trim())
        setDraft("")
      }
      return
    }
    if (step === 3) setMachine(host.trim())
    go(step + 1)
  }

  return (
    <div className={styles.demo}>
      <div className={styles.screen}>
        <div className={styles.bar}>
          {step > 0 ? (
            <button type="button" onClick={() => go(step - 1)}>
              ← Back
            </button>
          ) : (
            <span />
          )}
          <span>
            Step {step + 1} of {steps.length}
          </span>
          <button type="button" onClick={replay}>
            Replay
          </button>
        </div>
        <form
          aria-label="Try Carbon setup"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <div className={styles.content} key={step}>
            {step === 1 && <div className={styles.brand}>{agents[agent]}</div>}
            {step === 2 && (
              <HugeiconsIcon
                icon={FolderOpenIcon}
                size={52}
                strokeWidth={1.4}
                aria-hidden
              />
            )}
            {step === 3 && (
              <HugeiconsIcon
                icon={ServerStack01Icon}
                size={52}
                strokeWidth={1.4}
                aria-hidden
              />
            )}
            {step === 4 && <div className={styles.mark} aria-hidden />}
            <div className={styles.title} tabIndex={-1} ref={title}>
              {step === 4 ? question : heading}
            </div>
            {step !== 4 && (
              <div className={styles.description}>
                {step === 2
                  ? `Choose a folder or a sample GitHub repository for ${agent}.`
                  : description}
              </div>
            )}
            {step === 0 && (
              <div className={styles.agents}>
                {names.map((name) => (
                  <div key={name}>
                    {agents[name]}
                    {name}
                    {ready.includes(name) ? (
                      <span>
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          size={14}
                          aria-hidden
                        />
                        Ready
                      </span>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Set up ${name}`}
                        onClick={() => setReady([...ready, name])}
                      >
                        Set up
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {step === 1 && (
              <div className={styles.choices}>
                {ready.map((name) => (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={agent === name}
                    onClick={() => setAgent(name)}
                  >
                    {agents[name]}
                    {name}
                  </button>
                ))}
              </div>
            )}
            {step === 2 && (
              <>
                <div className={styles.choices}>
                  <button
                    type="button"
                    aria-pressed={repo === null}
                    onClick={() => setRepo(null)}
                  >
                    <HugeiconsIcon icon={FolderOpenIcon} aria-hidden />
                    Local folder
                  </button>
                </div>
                {repo === null && (
                  <input
                    aria-label="Folder path"
                    autoComplete="off"
                    placeholder="~/Projects/atlas"
                    value={folder}
                    onChange={(event) => setFolder(event.target.value)}
                    aria-invalid={!project}
                  />
                )}
                <div className={styles.github}>GitHub</div>
                <div className={styles.choices}>
                  {["atlas", "studio", "handbook"].map((name) => (
                    <button
                      type="button"
                      key={name}
                      aria-pressed={repo === name}
                      onClick={() => setRepo(name)}
                    >
                      <HugeiconsIcon icon={GitBranchIcon} aria-hidden />
                      {name}
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === 3 && (
              <label>
                SSH destination
                <input
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="dev@studio.local"
                  value={host}
                  onChange={(event) => setHost(event.target.value)}
                  aria-invalid={invalidHost}
                />
              </label>
            )}
            {invalid && (
              <div role="status" className={styles.error}>
                {step === 2
                  ? "Enter a folder name or choose a repository."
                  : "Try dev@studio.local or skip to work on this Mac."}
              </div>
            )}
            {step === 4 ? (
              <>
                <div className={styles.composer}>
                  <textarea
                    ref={composer}
                    value={draft}
                    aria-label={question}
                    placeholder="Describe a task…"
                    onChange={(event) => {
                      setDraft(event.target.value)
                      setSent("")
                    }}
                  />
                  <div className={styles.toolbar}>
                    <button type="button" onClick={() => go(1)}>
                      {agents[agent]}
                      {agent}
                      <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden />
                    </button>
                    <button type="button" onClick={() => go(2)}>
                      <HugeiconsIcon icon={FolderOpenIcon} aria-hidden />
                      <span>{project}</span>
                      <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden />
                    </button>
                    <button type="button" onClick={() => go(3)}>
                      <HugeiconsIcon icon={ServerStack01Icon} aria-hidden />
                      <span>{machine}</span>
                      <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden />
                    </button>
                    <button
                      className={styles.primary}
                      aria-label="Send demo task"
                      disabled={!draft.trim()}
                      type="submit"
                    >
                      <HugeiconsIcon icon={ArrowUp02Icon} aria-hidden />
                    </button>
                  </div>
                </div>
                <div className={styles.sent} role="status">
                  {sent && `Demo task · ${sent}`}
                </div>
              </>
            ) : (
              <div className={styles.actions}>
                {step === 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMachine("This Mac")
                      go(4)
                    }}
                  >
                    Skip for now
                  </button>
                )}
                <button
                  type="submit"
                  className={styles.primary}
                  disabled={invalid}
                >
                  {action} <span aria-hidden>→</span>
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
